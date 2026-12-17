#!/usr/bin/env python3
"""Unit tests for validate_confluence_xml.py."""

import unittest
from validate_confluence_xml import advisory_checks, validate_storage_xml


class ValidateConfluenceXmlTests(unittest.TestCase):
    def test_valid_storage_xml_passes(self) -> None:
        xml = (
            '<ac:structured-macro ac:name="anchor"><ac:parameter ac:name="">sec-1</ac:parameter></ac:structured-macro>'
            '<h2>Overview</h2>'
            '<p>Compute <code>2**8</code> or pass <code>**kwargs</code> and glob <code>src/**/*.ts</code>.</p>'
            '<table data-layout="full-width"><tbody><tr><th>Key</th><th>Value</th></tr>'
            '<tr><td>Status</td><td>Active&#160;now</td></tr></tbody></table>'
        )
        errs = validate_storage_xml(
            xml,
            title="Cursor-based pagination ADR",
            version_message="Fix pagination cursor edge case",
        )
        self.assertEqual(errs, [])

    def test_rejects_leaked_markdown_bold_inside_code(self) -> None:
        for snippet in ("<code>**strict**</code>", "<code>**ціна**</code>", "<code>**important!**</code>"):
            errs = validate_storage_xml(f"<p>Use {snippet} mode.</p>")
            self.assertTrue(any("Leaked markdown '**'" in e for e in errs), (snippet, errs))

    def test_rejects_explicit_ai_attribution_and_cursor_ide(self) -> None:
        xml = "<p>Clean body.</p>"
        errs = validate_storage_xml(xml, version_message="Edited with Cursor IDE")
        self.assertTrue(any("AI tool/model attribution" in e for e in errs), errs)
        copilot_errs = validate_storage_xml(
            "<p>Written by GitHub Copilot.</p>",
            allow_model_names_in_body=True,
        )
        self.assertTrue(any("Explicit AI attribution" in e for e in copilot_errs), copilot_errs)

    def test_rejects_misplaced_anchors_inside_or_after_heading(self) -> None:
        nested = '<h2><ac:structured-macro ac:name="anchor"><ac:parameter ac:name="">a</ac:parameter></ac:structured-macro>Title</h2>'
        self.assertTrue(any("nested inside" in e for e in validate_storage_xml(nested)))

        after_div = (
            '<h2>Title</h2>'
            '<div><ac:structured-macro ac:name="anchor"><ac:parameter ac:name="">a</ac:parameter></ac:structured-macro></div>'
            '<p>Body</p>'
        )
        self.assertTrue(any("not immediately preceding" in e for e in validate_storage_xml(after_div)))

        orphan = (
            '<ac:structured-macro ac:name="anchor"><ac:parameter ac:name="">orphan</ac:parameter></ac:structured-macro>'
            '<p>Separated from heading</p><h2>Heading</h2>'
        )
        self.assertTrue(any("not immediately preceding" in e for e in validate_storage_xml(orphan)))

    def test_sd_purity_year_pattern_works_past_2029(self) -> None:
        xml = "<p>Planned target rollout in 2031.</p>"
        warns = advisory_checks(xml, check_sd_purity=True)
        self.assertTrue(any("2031" in w for w in warns), warns)


if __name__ == "__main__":
    unittest.main()
