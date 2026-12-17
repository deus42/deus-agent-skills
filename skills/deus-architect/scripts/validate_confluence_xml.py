#!/usr/bin/env python3
"""Deterministic Confluence Cloud Storage XHTML Validator & Advisory Linter.

Hard-fail checks (exit 1 / raises ValueError):
  1. Non-empty strict UTF-8 input and well-formed XML parse (with ac:, ri:, at: namespaces).
  2. Zero raw &nbsp; entities outside CDATA/comments (must use &#160;).
  3. Zero double-escaped entities (&amp;amp;, &amp;#160;, &amp;#xA0;, etc.) outside
     CDATA/comments (scanned in source order).
  4. 100% of parsed <table> elements (unqualified or XHTML-namespaced) carry exact
     attribute data-layout="full-width".
  5. Zero leaked markdown bold (**...**) inside decoded <code> elements.
  6. Zero <a> links nested inside <code> elements (unqualified or XHTML-namespaced).
  7. Confluence Cloud Fabric anchor safety: parsed <ac:structured-macro ac:name="anchor">
     must appear immediately before <h1>-<h6>, never nested inside any heading.
  8. Explicit AI attribution (Co-Authored-By, Generated-By, Generated/Edited by/with AI)
     is ALWAYS banned in version messages, decoded body text (preserving inline continuity),
     rendered code macros, and XML comments (even when allow_model_names_in_body=True).
     AI model/tool names are ALWAYS banned in version messages and XML comments, and banned
     in decoded body text unless allow_model_names_in_body=True.

Advisory warnings (non-blocking; printed with --advisory / returned by advisory_checks):
  - UK English spellings in working EN docs.
  - ASCII operators (->, <=, >=) in prose outside code blocks.
  - Meta-sentences about the page itself ("This page describes...", etc.).
  - Optional Pure Stakeholder SD purity hints (--sd-purity). Program-local CI policies
    (such as a project's own solution-only gate) remain separate from this portable validator.

Importable API:
  - validate_storage_xml(xml, title="", version_message="", allow_model_names_in_body=False) -> list[str]
  - assert_valid_storage_xml(storage, version_message="", title="", allow_model_names_in_body=False) -> None
  - advisory_checks(xml, title="", check_sd_purity=False) -> list[str]
"""

from __future__ import annotations

import argparse
import html
import pathlib
import re
import sys
import xml.etree.ElementTree as ET
from typing import Iterable

AC_NS = "http://atlassian.com/content"
RI_NS = "http://atlassian.com/resource/identifier"
AT_NS = "http://atlassian.com/template"
XHTML_NS = "http://www.w3.org/1999/xhtml"
AC_MACRO_TAG = f"{{{AC_NS}}}structured-macro"
AC_PARAM_TAG = f"{{{AC_NS}}}parameter"
AC_PLAIN_TEXT_BODY_TAG = f"{{{AC_NS}}}plain-text-body"
AC_NAME_ATTR = f"{{{AC_NS}}}name"
HEADING_TAGS = frozenset({"h1", "h2", "h3", "h4", "h5", "h6"})
BLOCK_TAGS = frozenset({
    "p", "div", "li", "ul", "ol", "tr", "td", "th", "table", "thead", "tbody",
    "h1", "h2", "h3", "h4", "h5", "h6", "br", "hr", "blockquote", "pre", "dt", "dd",
})

# Single-pass source-order stripping so a CDATA opener inside a comment cannot swallow later markup
COMMENT_OR_CDATA_RE = re.compile(r"<!--.*?-->|<!\[CDATA\[.*?\]\]>", re.DOTALL)
DOUBLE_ESCAPE_RE = re.compile(
    r"&amp;(?:amp|lt|gt|quot|apos|#160|#\d+|#x[0-9a-fA-F]+);",
    re.IGNORECASE,
)

# Always banned everywhere (title, body, code macros, XML comments, version messages)
EXPLICIT_ATTRIBUTION_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("Co-Authored-By / Generated-By attribution", re.compile(r"\b(?:co-authored-by|generated-by)\b", re.I)),
    (
        "Explicit AI-authored/edited credit",
        re.compile(
            r"\b(?:generated|written|authored|created|edited|drafted)\s+(?:by|with|via|using)\s+"
            r"(?:ai|llm|claude|opus|sonnet|haiku|fable|gemini|gpt|codex|chatgpt|openai|anthropic|cursor|composer|antigravity)\b",
            re.I,
        ),
    ),
)

# Model/tool names: always banned in version messages & XML comments; body allows only with opt-in
MODEL_NAME_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("Claude model/tool name", re.compile(r"\bclaude(?:\s+(?:code|opus|sonnet|haiku|fable|\d))?\b", re.I)),
    ("Opus/Sonnet/Haiku/Fable version", re.compile(r"\b(?:opus|sonnet|haiku|fable)\s+\d+(?:\.\d+)?\b", re.I)),
    ("Gemini model name", re.compile(r"\bgemini\s+\d+(?:\.\d+)?(?:\s+\w+)?\b", re.I)),
    ("GPT model name", re.compile(r"\bgpt-\d+(?:\.\d+)?(?:\s+\w+)?\b", re.I)),
    ("Composer model name", re.compile(r"\bcomposer\s+\d+(?:\.\d+)?\b", re.I)),
    ("ChatGPT / OpenAI / Anthropic", re.compile(r"\b(?:chatgpt|openai|anthropic)\b", re.I)),
    ("Codex / Antigravity / Cursor AI", re.compile(r"\b(?:codex|antigravity|cursor\s+(?:ide|ai|cli|agent))\b", re.I)),
)

# Version messages never legitimately discuss database cursors; ban bare Cursor too
VERSION_MESSAGE_EXTRA_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("Cursor tool name", re.compile(r"\bcursor\b", re.I)),
)

# Advisory-only checks (never hard fail)
UK_SPELLING_RE = re.compile(
    r"\b(?:organis\w*|recognis\w*|stabilis\w*|prioritis\w*|catalogu\w*|finalis\w*"
    r"|minimis\w*|optimis\w*|customis\w*|programmes?|fulfil(?:ment|s)?|enrolment"
    r"|behaviour\w*|colour\w*|centres?|cancelled)\b",
    re.IGNORECASE,
)
META_SENTENCE_RE = re.compile(
    r"\b(?:this page (?:describes|uses|covers|outlines|provides)|the design above is)\b",
    re.IGNORECASE,
)
ASCII_ARROW_RE = re.compile(r"(?<!-)->(?!-)|<=|>=")

SD_PURITY_ADVISORY_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    (
        "Calendar date / year in Pure SD",
        re.compile(
            r"\b(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.?\s+\d{1,2}"
            r"|\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.?"
            r"|202[6-9])\b",
            re.I,
        ),
    ),
    (
        "Sign-off / overdue tracker language in Pure SD",
        re.compile(r"\b(?:sign-?offs?|signed\s+off|formal\s+signatures?|0/\d+|overdue)\b", re.I),
    ),
    (
        "Delivery / sprint / UAT / rollout terms in Pure SD",
        re.compile(r"\b(?:go-?live|sprint|uat|rollout|cutover|pre-?build\s+freeze|wbs|delivery\s+timeline)\b", re.I),
    ),
)


def _local_html_tag(tag: object) -> str:
    """Return lowercase HTML tag name for unqualified or XHTML-namespaced elements."""
    if not isinstance(tag, str):
        return ""
    if tag.startswith(f"{{{XHTML_NS}}}"):
        return tag[len(XHTML_NS) + 2 :].lower()
    if not tag.startswith("{"):
        return tag.lower()
    return ""


def _strip_cdata_and_comments(xml: str) -> str:
    return COMMENT_OR_CDATA_RE.sub("", xml)


def _parse_storage_xml(xml: str) -> ET.Element:
    wrapped = (
        f'<root xmlns:ac="{AC_NS}" xmlns:ri="{RI_NS}" xmlns:at="{AT_NS}">'
        + xml
        + "</root>"
    )
    parser = ET.XMLParser(target=ET.TreeBuilder(insert_comments=True))
    return ET.fromstring(wrapped, parser=parser)


def _extract_decoded_parts(root: ET.Element) -> tuple[str, list[str], list[str]]:
    """Collect decoded visible prose (preserving inline continuity), code-macro texts, and XML comments."""
    prose_chunks: list[str] = []
    code_texts: list[str] = []
    comments: list[str] = []

    def walk(node: ET.Element, in_code_macro: bool) -> None:
        if node.tag is ET.Comment:
            if node.text:
                comments.append(html.unescape(node.text))
            return

        is_code_macro = node.tag == AC_MACRO_TAG and node.attrib.get(AC_NAME_ATTR, "").lower() == "code"
        if is_code_macro:
            # Scan plain-text-body and non-language parameters independently so language="text"
            # can never concatenate onto the first token of the code body.
            for body_el in node.iter(AC_PLAIN_TEXT_BODY_TAG):
                body_txt = _elem_decoded_text(body_el)
                if body_txt.strip():
                    code_texts.append(body_txt)
            for param_el in node.iter(AC_PARAM_TAG):
                if param_el.attrib.get(AC_NAME_ATTR, "").lower() != "language":
                    ptxt = _elem_decoded_text(param_el)
                    if ptxt.strip():
                        code_texts.append(ptxt)
            for desc in node.iter():
                if desc.tag is ET.Comment and desc.text:
                    comments.append(html.unescape(desc.text))
            return

        ltag = _local_html_tag(node.tag)
        is_block = ltag in BLOCK_TAGS
        if is_block:
            prose_chunks.append(" ")
        if not in_code_macro and node.text:
            prose_chunks.append(node.text)
        for child in node:
            walk(child, in_code_macro)
            if not in_code_macro and child.tail:
                prose_chunks.append(child.tail)
        if is_block:
            prose_chunks.append(" ")

    walk(root, False)
    prose = re.sub(r"\s+", " ", "".join(prose_chunks)).strip()
    return prose, code_texts, comments


def _match_patterns(text: str, patterns: tuple[tuple[str, re.Pattern[str]], ...]) -> list[str]:
    hits: list[str] = []
    for label, pat in patterns:
        m = pat.search(text)
        if m:
            hits.append(f"{label} ({m.group(0)!r})")
    return hits


def _elem_decoded_text(node: ET.Element) -> str:
    parts: list[str] = []
    if node.text:
        parts.append(node.text)
    for child in node:
        if child.tag is not ET.Comment:
            parts.append(_elem_decoded_text(child))
        if child.tail:
            parts.append(child.tail)
    return "".join(parts)


def validate_storage_xml(
    xml: str,
    title: str = "",
    version_message: str = "",
    allow_model_names_in_body: bool = False,
) -> list[str]:
    """Run hard technical XHTML hygiene checks using parsed XML structure. Returns blocking errors."""
    errors: list[str] = []
    ctx = f"[{title}] " if title else ""

    # 0. Reject blank / whitespace-only XML
    if not xml or not xml.strip():
        errors.append(f"{ctx}Empty Confluence Storage XML content.")
        return errors

    raw_markup = _strip_cdata_and_comments(xml)

    # 1. Raw &nbsp; forbidden outside CDATA/comments
    if "&nbsp;" in raw_markup:
        errors.append(f"{ctx}Raw '&nbsp;' entity found; replace with numeric '&#160;'.")

    # 2. Double-escaped entities outside CDATA/comments (source-order stripped)
    dbl = DOUBLE_ESCAPE_RE.findall(raw_markup)
    if dbl:
        sample = ", ".join(sorted(set(dbl))[:5])
        errors.append(f"{ctx}Double-escaped XML entity found ({sample}).")

    # 3. Title & version message attribution / model-name checks (strict even when XML fails to parse)
    if title:
        title_decoded = html.unescape(title)
        title_hits = _match_patterns(
            title_decoded,
            EXPLICIT_ATTRIBUTION_PATTERNS + MODEL_NAME_PATTERNS + VERSION_MESSAGE_EXTRA_PATTERNS,
        )
        if title_hits:
            errors.append(f"{ctx}AI tool/model attribution in page title: {', '.join(title_hits)}.")

    if version_message:
        vm_decoded = html.unescape(version_message)
        vm_hits = _match_patterns(
            vm_decoded,
            EXPLICIT_ATTRIBUTION_PATTERNS + MODEL_NAME_PATTERNS + VERSION_MESSAGE_EXTRA_PATTERNS,
        )
        if vm_hits:
            errors.append(f"{ctx}AI tool/model attribution in version message: {', '.join(vm_hits)}.")

    # 4. Well-formed XML parse with Confluence Cloud storage namespaces
    try:
        root = _parse_storage_xml(xml)
    except ET.ParseError as exc:
        errors.append(f"{ctx}Malformed Confluence Storage XML: {exc}")
        return errors

    # 5. 100% full-width tables (unqualified or XHTML-namespaced)
    tables = [el for el in root.iter() if _local_html_tag(el.tag) == "table"]
    narrow = [el for el in tables if el.attrib.get("data-layout") != "full-width"]
    if narrow:
        errors.append(
            f"{ctx}{len(narrow)}/{len(tables)} <table> element(s) missing exact data-layout=\"full-width\"."
        )

    # 6. Inline <code> checks (decoded ** bold leak & nested <a> links, XHTML-aware)
    code_bold_hits = 0
    code_link_hits = 0
    for code_el in root.iter():
        if _local_html_tag(code_el.tag) != "code":
            continue
        if any(_local_html_tag(desc.tag) == "a" for desc in code_el.iter()):
            code_link_hits += 1
        if "**" in _elem_decoded_text(code_el):
            code_bold_hits += 1
    if code_bold_hits:
        errors.append(f"{ctx}Leaked markdown '**' found inside {code_bold_hits} <code> element(s).")
    if code_link_hits:
        errors.append(
            f"{ctx}Link nested inside {code_link_hits} <code> element(s); emit plain <a> outside <code>."
        )

    # 7. Confluence Cloud Fabric anchor safety (XHTML-aware):
    #    (a) never nested inside <h1>-<h6>;
    #    (b) never placed immediately AFTER <h1>-<h6> unless it immediately precedes the next heading.
    bad_nested_anchors = 0
    for heading in root.iter():
        if _local_html_tag(heading.tag) not in HEADING_TAGS:
            continue
        for macro in heading.iter(AC_MACRO_TAG):
            if macro.attrib.get(AC_NAME_ATTR) == "anchor":
                bad_nested_anchors += 1
    if bad_nested_anchors:
        errors.append(
            f"{ctx}{bad_nested_anchors} Confluence anchor macro(s) nested inside <h1>-<h6>; emit anchor immediately BEFORE the heading."
        )

    def _is_anchor_block(el: ET.Element) -> bool:
        if el.tag == AC_MACRO_TAG and el.attrib.get(AC_NAME_ATTR) == "anchor":
            return True
        if _local_html_tag(el.tag) == "p":
            sub = [c for c in el if c.tag is not ET.Comment]
            if (
                len(sub) == 1
                and sub[0].tag == AC_MACRO_TAG
                and sub[0].attrib.get(AC_NAME_ATTR) == "anchor"
                and not (el.text or "").strip()
                and not (sub[0].tail or "").strip()
            ):
                return True
        return False

    bad_after_anchors = 0
    for parent in root.iter():
        children = [c for c in parent if c.tag is not ET.Comment]
        for idx, ch in enumerate(children):
            if not _is_anchor_block(ch):
                continue
            prev_is_heading = idx > 0 and _local_html_tag(children[idx - 1].tag) in HEADING_TAGS
            next_is_heading = (idx + 1 < len(children)) and _local_html_tag(children[idx + 1].tag) in HEADING_TAGS
            if prev_is_heading and not next_is_heading:
                bad_after_anchors += 1
    if bad_after_anchors:
        errors.append(
            f"{ctx}{bad_after_anchors} Confluence anchor macro(s) placed immediately AFTER <h1>-<h6>; emit heading anchors immediately BEFORE the heading."
        )

    # 8. Decoded body prose, rendered code macros, and XML comments
    prose, code_texts, comments = _extract_decoded_parts(root)

    # Explicit attribution is ALWAYS banned in prose AND rendered code macros
    attr_hits = _match_patterns(prose, EXPLICIT_ATTRIBUTION_PATTERNS)
    if attr_hits:
        errors.append(f"{ctx}Explicit AI attribution in page body: {', '.join(attr_hits)}.")

    if code_texts:
        joined_code = "\n".join(code_texts)
        code_attr_hits = _match_patterns(joined_code, EXPLICIT_ATTRIBUTION_PATTERNS)
        if code_attr_hits:
            errors.append(f"{ctx}Explicit AI attribution in code macro: {', '.join(code_attr_hits)}.")
        if not allow_model_names_in_body:
            code_model_hits = _match_patterns(joined_code, MODEL_NAME_PATTERNS)
            if code_model_hits:
                errors.append(
                    f"{ctx}AI tool/model name in code macro (pass allow_model_names_in_body=True if intentional): "
                    + ", ".join(code_model_hits)
                    + "."
                )

    # XML comments NEVER permit explicit attribution OR model/tool names
    if comments:
        joined_comments = "\n".join(comments)
        comment_hits = _match_patterns(
            joined_comments,
            EXPLICIT_ATTRIBUTION_PATTERNS + MODEL_NAME_PATTERNS + VERSION_MESSAGE_EXTRA_PATTERNS,
        )
        if comment_hits:
            errors.append(f"{ctx}AI tool/model attribution in XML comment: {', '.join(comment_hits)}.")

    # Model/tool names in decoded prose unless explicitly opted in
    if not allow_model_names_in_body:
        body_model_hits = _match_patterns(prose, MODEL_NAME_PATTERNS)
        if body_model_hits:
            errors.append(
                f"{ctx}AI tool/model name in page body (pass allow_model_names_in_body=True if intentional): "
                + ", ".join(body_model_hits)
                + "."
            )

    return errors


def assert_valid_storage_xml(
    storage: str,
    version_message: str = "",
    title: str = "",
    allow_model_names_in_body: bool = False,
) -> None:
    """Fail-closed pre-publish assertion for Confluence publishers."""
    errs = validate_storage_xml(
        storage,
        title=title,
        version_message=version_message,
        allow_model_names_in_body=allow_model_names_in_body,
    )
    if errs:
        joined = "\n  - ".join(errs)
        raise ValueError(f"Confluence Storage XML validation failed:\n  - {joined}")


def advisory_checks(
    xml: str,
    title: str = "",
    check_sd_purity: bool = False,
) -> list[str]:
    """Non-blocking advisory warnings for spelling, typography, and optional SD purity."""
    warnings: list[str] = []
    ctx = f"[{title}] " if title else ""
    try:
        root = _parse_storage_xml(xml)
        text, _, _ = _extract_decoded_parts(root)
    except ET.ParseError:
        text = re.sub(r"<[^>]+>", " ", _strip_cdata_and_comments(xml))

    uk = sorted(set(m.group(0) for m in UK_SPELLING_RE.finditer(text)))
    if uk:
        warnings.append(f"{ctx}UK spelling advisory (prefer US English): {', '.join(uk[:8])}")

    meta = sorted(set(m.group(0) for m in META_SENTENCE_RE.finditer(text)))
    if meta:
        warnings.append(f"{ctx}Meta-sentence advisory (cut prose about the page itself): {', '.join(meta[:4])}")

    if ASCII_ARROW_RE.search(text):
        warnings.append(f"{ctx}ASCII operator advisory ('->'/'<='/>=' found in prose; prefer Unicode → ≤ ≥).")

    if check_sd_purity:
        for label, pat in SD_PURITY_ADVISORY_PATTERNS:
            hits = sorted(set(m.group(0) for m in pat.finditer(text)))
            if hits:
                warnings.append(f"{ctx}SD purity advisory ({label}): {', '.join(hits[:6])}")

    return warnings


def _run_cli(argv: Iterable[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Validate Confluence Cloud Storage XHTML files (hard hygiene errors + optional advisories)."
    )
    parser.add_argument("files", nargs="+", type=pathlib.Path, help="XML file(s) to validate")
    parser.add_argument("--allow-models", action="store_true", help="Allow AI model/tool names in page body")
    parser.add_argument("--version-message", default="", help="Confluence version message to audit")
    parser.add_argument("--advisory", action="store_true", help="Print non-blocking advisory warnings")
    parser.add_argument(
        "--sd-purity",
        action="store_true",
        help="Include Pure Stakeholder SD purity hints in advisory output (implies --advisory)",
    )
    args = parser.parse_args(list(argv) if argv is not None else None)

    total_errors = 0
    for path in args.files:
        if not path.exists():
            print(f"[FAIL] File not found: {path}", file=sys.stderr)
            total_errors += 1
            continue
        try:
            xml = path.read_text(encoding="utf-8")
        except UnicodeDecodeError as exc:
            print(f"[FAIL] [{path.name}] Invalid UTF-8 encoding: {exc}", file=sys.stderr)
            total_errors += 1
            continue

        errs = validate_storage_xml(
            xml,
            title=path.name,
            version_message=args.version_message,
            allow_model_names_in_body=args.allow_models,
        )
        if errs:
            total_errors += len(errs)
            for err in errs:
                print(f"[FAIL] {err}", file=sys.stderr)
        else:
            print(f"[OK]   {path}")

        if args.advisory or args.sd_purity:
            for warn in advisory_checks(xml, title=path.name, check_sd_purity=args.sd_purity):
                print(f"[WARN] {warn}")

    return 1 if total_errors else 0


if __name__ == "__main__":
    raise SystemExit(_run_cli())
