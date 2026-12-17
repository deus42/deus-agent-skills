#!/usr/bin/env node
// Deterministic zero-LLM detector and merge gate for AI code slop, edge-casing,
// benchmaxxing, test-weakening, and rabbit-hole bloat across any git repository
// (TS/JS, Python, GDScript, Go, Rust, Swift, Java/Kotlin, Ruby, C/C++/C#).
//
// Usage:
//   node scripts/scan.mjs [repoPath] [--commits 500] [--top 15] [--support-paths <regex>] [--domain-ids <regex>] [--json]
//   node scripts/scan.mjs [repoPath] --diff [baseRef] [--staged] [--paths p1,p2] [--paths-file file] [--domain-ids <regex>] [--json] [--no-fail]
//
// Exit codes:
//   0 = CLEAN
//   1 = WARN_CHECK_EDGE_CASING (--diff / --staged unless --no-fail)
//   2 = BLOCK_SLOP_REVIEW or ERROR_FAIL_CLOSED (missing repo, invalid ref/regex, git/read failure)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const CODE_EXTS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs',
  '.py', '.gd', '.go', '.rs', '.swift', '.kt', '.java', '.rb', '.cs', '.cpp', '.c', '.h',
]);
const DATA_EXTS = new Set(['.json', '.jsonl', '.csv', '.tsv', '.yaml', '.yml', '.xml', '.sql']);
const IGNORE_ANYWHERE_DIRS = new Set([
  '.git', 'node_modules', '.next', 'dist', 'build', 'out', 'coverage',
  '.turbo', '.vercel', '.cache', '__pycache__', '.venv', 'venv', 'target',
  '.godot', '.import', 'vendor', 'output', 'tmp', '.agents', '.claude', '.codex',
]);
const IGNORE_TOP_DIRS = new Set(['data', 'backups', 'public']);
const SOURCE_ROOT_PREFIX_RE = /^(src|app|lib|pkg|internal|packages|scenes|server|client|web|api|core)\//i;
const TEST_DIR_RE = /(^|\/)(tests?|__tests__|spec|specs|e2e)(\/|$)/i;
const TEST_FILE_RE = /(?:^|\/)(?:test[-_][^/]+\.(?:py|gd|js|mjs|cjs|ts|tsx)|[^/]+(?:[._-](?:test|spec))\.[a-z]+)$/i;
const SCRIPT_DIR_RE = /(?:^|\/)(?:scripts|tools|bin)\//i;
const NON_APP_TOP_DIR_RE = /^(tasks|docs|marketing|deploy|\.github)\//i;

const SLOP_OK_RE = /(?:\/\/|#)\s*slop-ok:\s*\S+/i;
const EDGE_KW_RE = /\b(fallback|legacy|compat|compatibility|overrides|overridden|workaround|hack|band[-_ ]?aid|corrupt|repair|special[-_ ]?case|edge[-_ ]?case|malformed|chronically[-_ ]?blocked|known[-_ ]?broken|tombstone|quarantine)\b/gi;
const BENCHMAX_ID_RE = /(?:drive\.google\.com\/uc|app\.box\.com\/shared\/static|https?:\/\/[^\s"'`]+\.(?:csv|jsonl|parquet|sqlite|dump)\b)/g;
const TEST_ENV_SHORTCUT_RE = /\b(?:PYTEST_CURRENT_TEST|VITEST|JEST_WORKER_ID|MOCHA|testing\.Testing\s*\(|NODE_ENV\s*[!=]==?\s*["']test["']|OS\.has_feature\s*\(\s*["']testing["']\s*\))/;
const TEST_WEAKENING_RE = /(?:\b(?:it|test|describe|context)\.skip\s*\(|\b(?:xit|xdescribe|xtest)\s*\(|@pytest\.mark\.(?:skip|xfail)\b|#\[ignore\]|\bt\.Skip(?:f|Now)?\s*\(|@(?:ts-ignore|ts-expect-error|ts-nocheck)\b|eslint-disable(?:-next-line)?\b|#\s*noqa\b)/;
const ASSERTION_RE = /\b(?:expect\s*\(|assert(?:Equal|Equals|True|False|Raises|In|Is|Not)?\b|assert_eq!\s*\(|assert_ne!\s*\(|assert!\s*\(|t\.(?:Error|Fatal|Fail))/;
// Matches benchmaxxing literal equality: multi-word string ("black widow"), literal array ([1, 2, 3]), or direct URL literal
const LITERAL_BRANCH_RE = /\b(?:if|elif|else\s+if|case)\b[^\n]{0,80}(?<![!=])===?\s*(?:["'][^"'\n]*\s+[^"'\n]{2,50}["']|\[[^\]]{2,40}\]|["']https?:\/\/[^"']+["'])/;

const DIY_INFRA_TOKEN_RE = /(?:^|[-_/.])(queue|runner|sync|refresh|resolver|worker|lease|checkpoint|backoff|reconcil|topup|enrichment)(?:[-_/.]|$)/i;
const DIY_HELPER_RE = /\b(?:(?:async\s+)?function|def|func|fn)\s+(?:\([^)]+\)\s+)?((?:with_?\w*retry\w*|retry[A-Z_]\w*|(?:acquire|release|renew|extend)_?\w*lease\w*|(?:save|load|write|read|persist|resume|sync)_?\w*checkpoint\w*|\w*(?:circuit_?breaker|transient\w*error)\w*))\b/gi;
const DATED_FILE_RE = /(?:20[2-9]\d{5}|20[2-9]\d-\d{2}-\d{2})/;
const YEAR_PINNED_SRC_RE = /[-_](20[2-9]\d)(?:[-_.]|$)/;
const ONEOFF_SCRIPT_PREFIX_RE = /^(repair|curate|fix|patch|clean|prune|remove|delete|dedup|dedupe|merge|split|attach|link|reassign|restore|reconcile|rewrite|normalize|sanitize|override|backfill)[-_]/i;
const DEFAULT_SUPPORT_PATH_PATTERN = '(?:^|[-_/.])(scraper|crawler|enrich|sync|import|observability|admin|audit|health|repair|corrupt|backfill|resolver|heuristic|fallback|legacy|compat|queue|worker)(?:[-_/.]|$)';
const EXCLUDED_FIX_LOOP_SCOPES = new Set(['ci', 'deps', 'docs', 'chore', 'build', 'release']);
const HTTP_OR_CONFIG_KEY_RE = /^(?:(?:x|sec|access-control|content|cache|accept|if|transfer|proxy|strict|referrer|permissions|cross-origin)-[a-z0-9-]+|accept|authorization|connection|cookie|etag|expect|forwarded|from|host|origin|pragma|range|referer|te|trailer|upgrade|user-agent|vary|via|warning|location|server|date|expires|allow)$/i;
const HTTP_OR_CONFIG_VAL_RE = /^(?:(?:application|text|image|audio|video|multipart)\/[a-z0-9.+-]+(?:;\s*[a-z0-9=._-]+)*|(?:no-store|no-cache|private|public|must-revalidate|max-age=\d+|gzip|br|deflate|chunked|keep-alive|close|same-origin|strict-origin|utf-8)(?:,\s*[a-z0-9=._-]+)*)$/i;

const GENERIC_STEMS = new Set([
  'page', 'layout', 'route', 'index', 'types', 'type', 'schema', 'utils', 'util',
  'helpers', 'helper', 'constants', 'config', 'repository', 'store', 'actions',
  'client', 'server', 'service', 'model', 'models', 'shared', 'common', 'main', 'app',
]);
const VERB_PREFIXES = new Set([
  'get', 'set', 'use', 'run', 'build', 'create', 'parse', 'render', 'format',
  'validate', 'check', 'verify', 'test', 'fix', 'repair', 'curate', 'backfill',
  'import', 'export', 'sync', 'refresh', 'load', 'save', 'fetch', 'list',
]);

function parseArgs(argv) {
  const opts = {
    repoPath: process.cwd(),
    commits: 500,
    top: 15,
    json: false,
    diff: false,
    staged: false,
    diffBase: null,
    noFail: false,
    pathsRaw: [],
    pathsFiles: [],
    supportPathsPattern: null,
    domainIdsPattern: null,
    argError: null,
  };
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--no-fail') opts.noFail = true;
    else if (a === '--staged') {
      opts.diff = true;
      opts.staged = true;
    } else if (a === '--commits') {
      const val = argv[++i];
      if (!val || val.startsWith('--') || !/^\d+$/.test(val)) opts.argError = '--commits requires a positive integer';
      else opts.commits = Number.parseInt(val, 10) || 500;
    } else if (a === '--top') {
      const val = argv[++i];
      if (!val || val.startsWith('--') || !/^\d+$/.test(val)) opts.argError = '--top requires a positive integer';
      else opts.top = Number.parseInt(val, 10) || 15;
    } else if (a === '--support-paths') {
      const val = argv[++i];
      if (!val || val.startsWith('--')) opts.argError = '--support-paths requires a regex pattern';
      else opts.supportPathsPattern = val;
    } else if (a === '--domain-ids') {
      const val = argv[++i];
      if (!val || val.startsWith('--')) opts.argError = '--domain-ids requires a regex pattern';
      else opts.domainIdsPattern = val;
    } else if (a === '--paths') {
      const val = argv[++i];
      if (!val || val.startsWith('--')) opts.argError = '--paths requires a comma-separated list of file paths';
      else opts.pathsRaw.push(val);
    } else if (a === '--paths-file') {
      const val = argv[++i];
      if (!val || val.startsWith('--')) opts.argError = '--paths-file requires a file path';
      else opts.pathsFiles.push(val);
    } else if (a === '--diff') {
      opts.diff = true;
      if (argv[i + 1] && !argv[i + 1].startsWith('--')) opts.diffBase = argv[++i];
    } else if (a.startsWith('--')) {
      opts.argError = `Unknown flag: ${a}`;
    } else {
      positional.push(a);
    }
  }
  if (positional[0]) opts.repoPath = path.resolve(positional[0]);
  return opts;
}

function compileOptionalRegex(pattern, flags, flagName) {
  if (!pattern) return { ok: true, regex: null };
  try {
    return { ok: true, regex: new RegExp(pattern, flags) };
  } catch (err) {
    return { ok: false, error: `Invalid regex for ${flagName}: ${err.message}` };
  }
}

function buildDomainIdRegex(extraPattern) {
  if (!extraPattern) return { ok: true, regex: BENCHMAX_ID_RE };
  const check = compileOptionalRegex(extraPattern, 'g', '--domain-ids');
  if (!check.ok) return check;
  return { ok: true, regex: new RegExp(`(?:${BENCHMAX_ID_RE.source})|(?:${extraPattern})`, 'g') };
}

function buildSupportPathRegex(extraPattern) {
  if (!extraPattern) return { ok: true, regex: new RegExp(DEFAULT_SUPPORT_PATH_PATTERN, 'i') };
  const check = compileOptionalRegex(extraPattern, 'i', '--support-paths');
  if (!check.ok) return check;
  return { ok: true, regex: new RegExp(`(?:${DEFAULT_SUPPORT_PATH_PATTERN})|(?:${extraPattern})`, 'i') };
}

function normalizeScopePath(repoRoot, inputBaseDir, raw) {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, rel: null };
  const slashNorm = trimmed.replace(/\\/g, '/');
  const resolved = path.isAbsolute(trimmed)
    ? (fs.existsSync(trimmed) ? fs.realpathSync(trimmed) : path.resolve(trimmed))
    : path.resolve(inputBaseDir, slashNorm);
  const rel = path.relative(repoRoot, resolved).replace(/\\/g, '/');
  if (!rel || rel === '.' || rel === '..' || rel.startsWith('../')) {
    return { ok: false, error: `Scope path escapes repository root: "${raw}"` };
  }
  const clean = path.posix.normalize(rel).replace(/^\.\//, '').replace(/\/+$/, '');
  if (!clean || clean === '.' || clean === '..' || clean.startsWith('../')) {
    return { ok: false, error: `Invalid scope path: "${raw}"` };
  }
  return { ok: true, rel: clean };
}

function resolvePathScope(opts, repoRoot, inputBaseDir) {
  if (opts.argError) return { error: opts.argError };
  if (opts.pathsRaw.length === 0 && opts.pathsFiles.length === 0) return null;
  const scope = new Set();
  for (const chunk of opts.pathsRaw) {
    for (const part of chunk.split(',')) {
      if (!part.trim()) continue;
      const norm = normalizeScopePath(repoRoot, inputBaseDir, part);
      if (!norm.ok) return { error: norm.error };
      if (norm.rel) scope.add(norm.rel);
    }
  }
  for (const fileArg of opts.pathsFiles) {
    const resolved = path.isAbsolute(fileArg) ? fileArg : path.resolve(process.cwd(), fileArg);
    let content;
    try {
      content = fs.readFileSync(resolved, 'utf8');
    } catch (err) {
      return { error: `Failed to read --paths-file "${fileArg}": ${err.message}` };
    }
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const norm = normalizeScopePath(repoRoot, inputBaseDir, trimmed);
      if (!norm.ok) return { error: norm.error };
      if (norm.rel) scope.add(norm.rel);
    }
  }
  if (scope.size === 0) return { error: '--paths / --paths-file resolved to zero valid repo-relative paths' };
  return scope;
}

function runGit(repoPath, args) {
  try {
    const stdout = execFileSync('git', args, {
      cwd: repoPath,
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { ok: true, stdout };
  } catch (err) {
    return { ok: false, stdout: '', stderr: (err.stderr ? String(err.stderr) : err.message).trim() };
  }
}

function isIgnoredPath(rel) {
  const parts = rel.split('/');
  if (IGNORE_TOP_DIRS.has(parts[0])) return true;
  return parts.some((p) => IGNORE_ANYWHERE_DIRS.has(p));
}

function listRepoFiles(rootDir) {
  const tracked = runGit(rootDir, ['ls-files', '-z']);
  if (tracked.ok) {
    const others = runGit(rootDir, ['ls-files', '-z', '--others', '--exclude-standard']);
    const seen = new Set();
    for (const rel of [...tracked.stdout.split('\0'), ...(others.ok ? others.stdout.split('\0') : [])]) {
      if (!rel || isIgnoredPath(rel)) continue;
      seen.add(rel);
    }
    return [...seen];
  }
  const out = [];
  function walk(dir, relPrefix = '') {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (e.name.startsWith('.') && e.name !== '.github') continue;
      const rel = relPrefix ? `${relPrefix}/${e.name}` : e.name;
      if (e.isDirectory()) {
        if (isIgnoredPath(rel)) continue;
        walk(path.join(dir, e.name), rel);
      } else if (e.isFile()) {
        out.push(rel);
      }
    }
  }
  walk(rootDir);
  return out;
}

function isScriptFile(rel) {
  // Godot keeps gameplay code in scripts/*.gd; never treat .gd, src/lib/tools/*, or scripts/data/* as ops scripts.
  if (path.extname(rel).toLowerCase() === '.gd') return false;
  if (/(^|\/)(src|lib|app|pkg|internal)\//.test(rel)) return false;
  if (/(^|\/)scripts\/data\//i.test(rel)) return false;
  return SCRIPT_DIR_RE.test(rel);
}

function isTestFile(rel) {
  const ext = path.extname(rel).toLowerCase();
  return CODE_EXTS.has(ext) && (TEST_DIR_RE.test(rel) || TEST_FILE_RE.test(rel));
}

function isSourceFile(rel) {
  if (isTestFile(rel) || isScriptFile(rel) || NON_APP_TOP_DIR_RE.test(rel)) return false;
  const ext = path.extname(rel).toLowerCase();
  return CODE_EXTS.has(ext);
}

function stripInlineComment(line, ext) {
  if (ext === '.py' || ext === '.gd' || ext === '.rb') {
    const idx = line.indexOf('#');
    return idx === -1 ? line : line.slice(0, idx);
  }
  if (/^\s*(\/\/|\*|\/\*)/.test(line)) return '';
  return line.replace(/(?<!:)\/\/.*$/, '');
}

function splitActiveLines(rawLines, ext) {
  const active = [];
  let suppressed = 0;
  let inRustTestMod = false;
  for (const line of rawLines) {
    if (ext === '.rs' && /^\s*#\[cfg\(test\)\]/.test(line)) {
      inRustTestMod = true;
      continue;
    }
    if (inRustTestMod) continue;
    if (SLOP_OK_RE.test(line)) {
      suppressed += 1;
      continue;
    }
    active.push(line);
  }
  return { active, suppressed };
}

function countBranches(lines, ext) {
  let count = 0;
  for (const line of lines) {
    const code = stripInlineComment(line, ext);
    if (!code) continue;
    const m = code.match(/\b(?:if|elif|else\s+if|switch|case|match|select|when)\b/g);
    if (m) count += m.length;
  }
  return count;
}

function countRegexes(lines, ext) {
  let count = 0;
  const isUi = ext === '.tsx' || ext === '.jsx';
  const pyRe = /\bre\.(?:compile|search|match|fullmatch|findall|finditer|sub|split)\s*\(/g;
  const goRe = /\bregexp\.(?:Must)?Compile(?:POSIX)?\s*\(/g;
  const rsRe = /\bRegex::new\s*\(/g;
  const gdRe = /\bRegEx\.new\s*\(/g;
  const swiftRe = /\b(?:NSRegularExpression\s*\(|Regex\s*\()/g;
  const jsRe = /\bnew\s+RegExp\s*\(|(?:^|[=(:,[!&|?]\s*|\breturn\s+)\/(?![/*\s])[^/\n]{2,120}\/[gimsuyd]*(?![\w/])/g;

  for (const line of lines) {
    if (line.length > 500) continue;
    const code = stripInlineComment(line, ext);
    if (!code) continue;
    if (ext === '.py') {
      count += (code.match(pyRe) || []).length;
    } else if (ext === '.go') {
      count += (code.match(goRe) || []).length;
    } else if (ext === '.rs') {
      count += (code.match(rsRe) || []).length;
    } else if (ext === '.gd') {
      count += (code.match(gdRe) || []).length;
    } else if (ext === '.swift') {
      count += (code.match(swiftRe) || []).length;
    } else {
      if (isUi && /^\s*</.test(code)) continue;
      const stripped = code.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, '""');
      count += (stripped.match(jsRe) || []).length;
    }
  }
  return count;
}

function countEdgeKeywords(lines, ext) {
  let count = 0;
  for (const line of lines) {
    const code = stripInlineComment(line, ext);
    if (!code) continue;
    const m = code.match(EDGE_KW_RE);
    if (m) count += m.length;
  }
  return count;
}

function countLiteralBranches(lines, ext) {
  let count = 0;
  const samples = [];
  for (const line of lines) {
    const code = stripInlineComment(line, ext);
    if (!code) continue;
    // Ignore standard runtime/DOM/OS/entrypoint checks
    if (/\b(?:typeof|__name__|sys\.platform|process\.platform|tagName|event\.key|pathname|req\.url|method|content-type)\b/.test(code)) continue;
    if (LITERAL_BRANCH_RE.test(code)) {
      count += 1;
      if (samples.length < 3) samples.push(code.trim().slice(0, 80));
    }
  }
  return { count, samples };
}

function detectSparseNumberKeys(text) {
  // Detects cherry-picked numeric keys like 1..12 jumping to 39, 43 (skipping pure enum ID->label maps)
  const blocks = text.match(/\{[^{}]{80,4000}\}/g) || [];
  const hits = [];
  for (const b of blocks) {
    const matches = [...b.matchAll(/(?:["'](\d{1,4})["']|\b(\d{1,4}))\s*:\s*([^\n,]{1,60})/g)];
    if (matches.length < 6) continue;
    // If every value is a simple short label string (e.g. numeric enum ID -> "Label"), treat as an enum map.
    const allShortStrings = matches.every((m) => /^\s*["'][A-Za-zА-Яа-яІіЇїЄєҐґ0-9 _&-]{2,32}["']\s*$/.test(m[3]));
    if (allShortStrings) continue;
    const nums = matches.map((m) => Number(m[1] || m[2]));
    const sorted = [...new Set(nums)].sort((a, b2) => a - b2);
    const hasLowRun = sorted.filter((n) => n >= 1 && n <= 12).length >= 5;
    if (!hasLowRun) continue;
    const gaps = [];
    for (let i = 1; i < sorted.length; i += 1) {
      const prev = sorted[i - 1];
      const curr = sorted[i];
      if (curr - prev > 5 && curr % 10 !== 0 && curr % 5 !== 0 && curr < 1900) {
        gaps.push(curr);
      }
    }
    if (gaps.length >= 1) hits.push(gaps.slice(0, 6));
  }
  return hits;
}

function findLargeLiteralTables(lines) {
  const tables = [];
  for (let i = 0; i < lines.length; i += 1) {
    const m = lines[i].match(
      /^(?:export\s+)?(?:const|let|var)\s+([A-Z][A-Z0-9_]{3,})\s*(?::[^=]+)?=\s*(?:new\s+(?:Set|Map)\s*\(|[\[{])|^([A-Z][A-Z0-9_]{3,})\s*(?::[^=]+)?=\s*[\[{]/
    );
    if (!m) continue;
    const name = m[1] || m[2];
    let depth = 0;
    let started = false;
    let end = i;
    for (let j = i; j < lines.length && j - i < 2000; j += 1) {
      for (const ch of lines[j]) {
        if (ch === '{' || ch === '[' || ch === '(') {
          depth += 1;
          started = true;
        } else if (ch === '}' || ch === ']' || ch === ')') {
          depth -= 1;
        }
      }
      if (started && depth <= 0) {
        end = j;
        break;
      }
    }
    const span = end - i + 1;
    if (span >= 25) {
      const slice = lines.slice(i, end + 1).join('\n');
      const quotedStrings = (slice.match(/["'][^"'\n]{2,80}["']/g) || []).length;
      const entityIds = (slice.match(BENCHMAX_ID_RE) || []).length;
      const urls = (slice.match(/https?:\/\/[^\s"'`]+/g) || []).length;
      tables.push({ name, line: i + 1, span, quotedStrings, entityIds, urls });
    }
  }
  return tables;
}

function subsystemKey(rel) {
  const base = path.basename(rel, path.extname(rel))
    .replace(/\.(test|spec)$/, '')
    .replace(/_test$/, '')
    .replace(/^test_/, '');
  const parts = base.split(/[-_]/).filter(Boolean).map((p) => p.toLowerCase());
  const stem = parts[0] || base.toLowerCase();
  if (GENERIC_STEMS.has(stem)) {
    const dirs = rel.split('/').slice(0, -1).filter((d) => !['src', 'lib', 'app', 'components', 'tests', 'test', 'api', 'pkg', 'internal'].includes(d.toLowerCase()));
    return dirs.length > 0 ? dirs[dirs.length - 1].toLowerCase() : null;
  }
  if (parts.length >= 2 && !VERB_PREFIXES.has(parts[0]) && !GENERIC_STEMS.has(parts[1]) && parts[1].length >= 3 && !/^\d+$/.test(parts[1])) {
    if (['db', 'http', 'cli', 'api', 'ui', 'io', 'dto', 'map', 'set', 'job', 'log', 'err', 'ops', 'css', 'svg', 'xml', 'csv', 'sql'].includes(parts[1])) {
      return parts[0];
    }
    if (['store', 'queue', 'runner', 'sync', 'refresh', 'resolver', 'parser', 'audit', 'snapshot', 'selector', 'vision', 'policy', 'client', 'server', 'service', 'schema', 'types', 'utils', 'helper', 'helpers', 'config', 'query', 'index', 'writer', 'reader', 'filter', 'filters', 'panel', 'card', 'page', 'modal', 'form', 'list', 'view', 'item', 'items', 'data', 'meta', 'state', 'plan', 'score', 'scoring', 'manifest'].includes(parts[1])) {
      return parts[0];
    }
    return `${parts[0]}-${parts[1]}`;
  }
  return stem;
}

function unquoteGitPath(rawPath) {
  let p = rawPath.trim();
  if (p.startsWith('"') && p.endsWith('"')) {
    p = p.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
  if (p.startsWith('b/') || p.startsWith('a/')) p = p.slice(2);
  return p;
}

function scanDiff(opts) {
  const { repoPath: inputPath, diffBase: baseRef, staged } = opts;
  if (opts.argError) {
    return {
      mode: 'diff',
      baseRef: staged ? '--cached' : (baseRef || 'HEAD'),
      error: opts.argError,
      flags: [],
      verdict: 'ERROR_FAIL_CLOSED',
      exitCode: 2,
    };
  }
  const supportBuilt = buildSupportPathRegex(opts.supportPathsPattern);
  if (!supportBuilt.ok) {
    return {
      mode: 'diff',
      baseRef: staged ? '--cached' : (baseRef || 'HEAD'),
      error: supportBuilt.error,
      flags: [],
      verdict: 'ERROR_FAIL_CLOSED',
      exitCode: 2,
    };
  }
  const domainIdBuilt = buildDomainIdRegex(opts.domainIdsPattern);
  if (!domainIdBuilt.ok) {
    return {
      mode: 'diff',
      baseRef: staged ? '--cached' : (baseRef || 'HEAD'),
      error: domainIdBuilt.error,
      flags: [],
      verdict: 'ERROR_FAIL_CLOSED',
      exitCode: 2,
    };
  }
  const domainIdRe = domainIdBuilt.regex;

  let repoStat;
  try {
    repoStat = fs.statSync(inputPath);
  } catch {
    return {
      mode: 'diff',
      baseRef: staged ? '--cached' : (baseRef || 'HEAD'),
      error: `Repository path does not exist: ${inputPath}`,
      flags: [],
      verdict: 'ERROR_FAIL_CLOSED',
      exitCode: 2,
    };
  }
  if (!repoStat.isDirectory()) {
    return {
      mode: 'diff',
      baseRef: staged ? '--cached' : (baseRef || 'HEAD'),
      error: `Repository path is not a directory: ${inputPath}`,
      flags: [],
      verdict: 'ERROR_FAIL_CLOSED',
      exitCode: 2,
    };
  }

  const topRes = runGit(inputPath, ['rev-parse', '--show-toplevel']);
  if (!topRes.ok || !topRes.stdout.trim()) {
    return {
      mode: 'diff',
      baseRef: staged ? '--cached' : (baseRef || 'HEAD'),
      error: `Not a git repository: ${inputPath}`,
      flags: [],
      verdict: 'ERROR_FAIL_CLOSED',
      exitCode: 2,
    };
  }
  const repoPath = fs.realpathSync(topRes.stdout.trim());
  const realInputPath = fs.realpathSync(inputPath);
  const pathScope = resolvePathScope(opts, repoPath, realInputPath);
  if (pathScope && pathScope.error) {
    return {
      mode: 'diff',
      baseRef: staged ? '--cached' : (baseRef || 'HEAD'),
      error: pathScope.error,
      flags: [],
      verdict: 'ERROR_FAIL_CLOSED',
      exitCode: 2,
    };
  }

  let effectiveBase = staged ? null : (baseRef || 'HEAD');
  if (!staged) {
    if (baseRef) {
      const checkRef = runGit(repoPath, ['rev-parse', '--verify', `${baseRef}^{commit}`]);
      if (!checkRef.ok) {
        return {
          mode: 'diff',
          baseRef,
          error: `Invalid git ref "${baseRef}": ${checkRef.stderr || 'not found'}`,
          flags: [],
          verdict: 'ERROR_FAIL_CLOSED',
          exitCode: 2,
        };
      }
    } else {
      const hasHead = runGit(repoPath, ['rev-parse', '--verify', 'HEAD']);
      if (!hasHead.ok) effectiveBase = null;
    }
  }

  // Query changed paths first with rename detection (-M) so multi-MB data/JSON moves never overflow git diff's stdout buffer.
  const nameStatusArgs = ['diff', '--name-status', '-M', '--no-color', '-z', effectiveBase || '--cached'];
  const nameStatusRes = runGit(repoPath, nameStatusArgs);
  if (!nameStatusRes.ok) {
    return {
      mode: 'diff',
      baseRef: effectiveBase || '--cached',
      error: `git diff --name-status failed: ${nameStatusRes.stderr}`,
      flags: [],
      verdict: 'ERROR_FAIL_CLOSED',
      exitCode: 2,
    };
  }

  const addedByFile = new Map();
  const removedByFile = new Map();
  const deletedTestPaths = [];
  const codeDiffGroups = [];
  const tokens = nameStatusRes.stdout.split('\0');
  for (let i = 0; i < tokens.length; i += 1) {
    const status = tokens[i];
    if (!status) continue;
    let oldPath = null;
    let targetPath;
    if (status.startsWith('R') || status.startsWith('C')) {
      oldPath = tokens[i + 1];
      targetPath = tokens[i + 2];
      i += 2;
    } else {
      targetPath = tokens[i + 1];
      i += 1;
    }
    if (!targetPath || isIgnoredPath(targetPath)) continue;
    if (pathScope && !pathScope.has(targetPath) && !(oldPath && pathScope.has(oldPath))) continue;
    if (status === 'D') {
      if (isTestFile(targetPath)) {
        deletedTestPaths.push(targetPath);
        codeDiffGroups.push([targetPath]);
      }
      continue;
    }
    const ext = path.extname(targetPath).toLowerCase();
    if (DATA_EXTS.has(ext)) {
      if (!addedByFile.has(targetPath)) addedByFile.set(targetPath, []);
      if (!removedByFile.has(targetPath)) removedByFile.set(targetPath, []);
    } else if (CODE_EXTS.has(ext) || ext === '.sh') {
      // Keep old+new paths together in the same diff chunk so git diff -M pairs renames accurately.
      codeDiffGroups.push(oldPath && !isIgnoredPath(oldPath) ? [oldPath, targetPath] : [targetPath]);
    }
  }

  // Force textual diffs (--text) and literal pathspecs (:(literal)) so .gitattributes (-diff) or brackets ([id]) cannot bypass or widen scope.
  const diffFlags = ['diff', '--text', '-M', '--no-color', '--src-prefix=a/', '--dst-prefix=b/', '--unified=0'];
  const expectedDiffTargets = new Set();
  const chunks = [];
  let currentChunk = [];
  for (const group of codeDiffGroups) {
    if (currentChunk.length + group.length > 150 && currentChunk.length > 0) {
      chunks.push(currentChunk);
      currentChunk = [];
    }
    for (const p of group) {
      currentChunk.push(`:(literal)${p}`);
    }
    expectedDiffTargets.add(group[group.length - 1]);
  }
  if (currentChunk.length > 0) chunks.push(currentChunk);

  const seenDiffFiles = new Set();
  for (const chunk of chunks) {
    const diffRes = effectiveBase
      ? runGit(repoPath, [...diffFlags, effectiveBase, '--', ...chunk])
      : runGit(repoPath, [...diffFlags, '--cached', '--', ...chunk]);
    if (!diffRes.ok) {
      return {
        mode: 'diff',
        baseRef: effectiveBase || '--cached',
        error: `git diff failed: ${diffRes.stderr}`,
        flags: [],
        verdict: 'ERROR_FAIL_CLOSED',
        exitCode: 2,
      };
    }

    let currentFile = null;
    let prevOldFile = null;
    for (const line of diffRes.stdout.split('\n')) {
      if (line.startsWith('diff --git ')) {
        const m = line.match(/^diff --git "?a\/(.+?)"? "?b\/(.+?)"?$/);
        if (m) seenDiffFiles.add(m[2]);
      } else if (line.startsWith('--- ')) {
        const src = line.slice(4).trim();
        prevOldFile = src === '/dev/null' ? null : unquoteGitPath(src);
      } else if (line.startsWith('+++ ')) {
        const target = line.slice(4).trim();
        if (target === '/dev/null') {
          // Retain deleted test files under their old path so deleted assertions are counted.
          currentFile = prevOldFile && isTestFile(prevOldFile) ? prevOldFile : null;
        } else {
          currentFile = unquoteGitPath(target);
        }
        if (currentFile) {
          seenDiffFiles.add(currentFile);
          if (!addedByFile.has(currentFile)) addedByFile.set(currentFile, []);
          if (!removedByFile.has(currentFile)) removedByFile.set(currentFile, []);
        }
      } else if (line.startsWith('+') && !line.startsWith('+++') && currentFile) {
        addedByFile.get(currentFile).push(line.slice(1));
      } else if (line.startsWith('-') && !line.startsWith('---') && currentFile) {
        removedByFile.get(currentFile).push(line.slice(1));
      }
    }
  }
  for (const expected of expectedDiffTargets) {
    if (!seenDiffFiles.has(expected)) {
      return {
        mode: 'diff',
        baseRef: effectiveBase || '--cached',
        error: `Missing diff output for changed code file "${expected}" (check gitattributes or binary markers)`,
        flags: [],
        verdict: 'ERROR_FAIL_CLOSED',
        exitCode: 2,
      };
    }
  }

  // Include untracked non-ignored files in working-tree diff mode (skip in --staged pre-commit mode).
  let untrackedCount = 0;
  if (!staged) {
    const untracked = runGit(repoPath, ['ls-files', '-z', '--others', '--exclude-standard']);
    if (!untracked.ok) {
      return {
        mode: 'diff',
        baseRef: effectiveBase || '--cached',
        error: `git ls-files --others failed: ${untracked.stderr}`,
        flags: [],
        verdict: 'ERROR_FAIL_CLOSED',
        exitCode: 2,
      };
    }
    for (const rel of untracked.stdout.split('\0')) {
      if (!rel || isIgnoredPath(rel) || addedByFile.has(rel)) continue;
      if (pathScope && !pathScope.has(rel)) continue;
      const full = path.join(repoPath, rel);
      let st;
      try {
        st = fs.statSync(full);
      } catch (err) {
        return {
          mode: 'diff',
          baseRef: effectiveBase || '--cached',
          error: `Failed to stat untracked file "${rel}": ${err.message}`,
          flags: [],
          verdict: 'ERROR_FAIL_CLOSED',
          exitCode: 2,
        };
      }
      if (!st.isFile()) continue;
      untrackedCount += 1;
      const ext = path.extname(rel).toLowerCase();
      if (st.size > 2 * 1024 * 1024) {
        if (CODE_EXTS.has(ext) || ext === '.sh') {
          return {
            mode: 'diff',
            baseRef: effectiveBase || '--cached',
            error: `Untracked code file "${rel}" exceeds 2 MiB scanner limit (${(st.size / (1024 * 1024)).toFixed(2)} MiB)`,
            flags: [],
            verdict: 'ERROR_FAIL_CLOSED',
            exitCode: 2,
          };
        }
        addedByFile.set(rel, []);
      } else {
        try {
          addedByFile.set(rel, fs.readFileSync(full, 'utf8').split('\n'));
        } catch (err) {
          return {
            mode: 'diff',
            baseRef: effectiveBase || '--cached',
            error: `Failed to read untracked file "${rel}": ${err.message}`,
            flags: [],
            verdict: 'ERROR_FAIL_CLOSED',
            exitCode: 2,
          };
        }
      }
      removedByFile.set(rel, []);
    }
  }

  const flags = [];
  let srcAdded = 0;
  let testAdded = 0;
  let suppressedLines = 0;
  let diffTotalAddedAsserts = 0;
  let diffTotalRemovedAsserts = 0;
  const pendingDeletedAssertFiles = [];

  for (const [file, rawAdded] of addedByFile.entries()) {
    if (isIgnoredPath(file)) continue;
    const ext = path.extname(file).toLowerCase();
    const full = path.join(repoPath, file);

    // Check large non-code data blobs added inside source tree
    if (SOURCE_ROOT_PREFIX_RE.test(file) && DATA_EXTS.has(ext)) {
      let blobSize = null;
      if (staged) {
        const sizeRes = runGit(repoPath, ['cat-file', '-s', `:${file}`]);
        if (sizeRes.ok) blobSize = Number.parseInt(sizeRes.stdout.trim(), 10);
      } else {
        try {
          blobSize = fs.statSync(full).size;
        } catch {
          blobSize = null;
        }
      }
      if (typeof blobSize === 'number' && Number.isFinite(blobSize) && blobSize >= 250 * 1024) {
        flags.push({
          severity: 'HIGH',
          kind: 'data_blob_added_in_src',
          file,
          detail: `Added ${(blobSize / (1024 * 1024)).toFixed(2)} MB non-code data file inside source tree`,
        });
      }
      continue;
    }

    const { active: lines, suppressed } = splitActiveLines(rawAdded, ext);
    suppressedLines += suppressed;
    const text = lines.join('\n');
    const loc = lines.length;
    const rawRemoved = removedByFile.get(file) || [];

    if (isScriptFile(file) && (DATED_FILE_RE.test(file) || ONEOFF_SCRIPT_PREFIX_RE.test(path.basename(file)))) {
      flags.push({
        severity: 'HIGH',
        kind: 'oneoff_script_added',
        file,
        detail: `Added ${loc} LOC one-off script (${path.basename(file)})`,
      });
      continue;
    }

    if (isTestFile(file)) {
      testAdded += loc;
      const weakened = lines.filter((l) => TEST_WEAKENING_RE.test(stripInlineComment(l, ext)));
      if (weakened.length > 0) {
        flags.push({
          severity: 'HIGH',
          kind: 'test_weakening_skip',
          file,
          detail: `Added ${weakened.length} skip/xfail/ignore directive(s) in tests`,
        });
      }
      const removedAsserts = rawRemoved.filter((l) => ASSERTION_RE.test(stripInlineComment(l, ext))).length;
      const addedAsserts = lines.filter((l) => ASSERTION_RE.test(stripInlineComment(l, ext))).length;
      diffTotalRemovedAsserts += removedAsserts;
      diffTotalAddedAsserts += addedAsserts;
      if (removedAsserts >= 2 && addedAsserts === 0) {
        const hollowed = weakened.length > 0 || lines.some((l) => /^\s*(?:pass|return)\b/.test(stripInlineComment(l, ext)));
        pendingDeletedAssertFiles.push({ file, removedAsserts, hollowed });
      }
      continue;
    }

    if (!isSourceFile(file)) continue;
    srcAdded += loc;

    // 1. Reward hack: production source checking if it is running under a test harness
    const testEnvHits = lines.filter((l) => TEST_ENV_SHORTCUT_RE.test(stripInlineComment(l, ext)));
    if (testEnvHits.length > 0) {
      flags.push({
        severity: 'HIGH',
        kind: 'test_env_shortcut_in_src',
        file,
        detail: `Production code branches on test runner environment (${testEnvHits[0].trim().slice(0, 70)})`,
      });
    }

    // 2. Type/lint suppression escape hatches added in source
    const suppressionsAdded = lines.filter((l) => /@(?:ts-ignore|ts-expect-error|ts-nocheck)\b|eslint-disable|#\s*noqa\b/.test(l));
    if (suppressionsAdded.length >= 2) {
      flags.push({
        severity: 'MED',
        kind: 'type_or_lint_suppression_added',
        file,
        detail: `Added ${suppressionsAdded.length} type/lint suppression directives`,
      });
    }

    // 3. Literal-conditioned branches (classic benchmaxxing: if q == "black widow" / if x == [1,2,3])
    const litBranches = countLiteralBranches(lines, ext);
    if (litBranches.count >= 2) {
      flags.push({
        severity: 'HIGH',
        kind: 'literal_branch_benchmax',
        file,
        detail: `${litBranches.count} branches compare directly to specific string/array literals (e.g. ${litBranches.samples[0]})`,
      });
    } else if (litBranches.count === 1 && loc <= 60) {
      flags.push({
        severity: 'MED',
        kind: 'literal_branch_patch',
        file,
        detail: `Single-literal special-case branch added (${litBranches.samples[0]})`,
      });
    }

    // 4. Hardcoded direct data-download URLs or custom --domain-ids in executable code (line + block comments stripped)
    const activeCodeText = lines
      .map((l) => stripInlineComment(l, ext))
      .join('\n')
      .replace(/\/\*[\s\S]*?\*\//g, '');
    const ids = activeCodeText.match(domainIdRe) || [];
    if (ids.length >= 2) {
      flags.push({
        severity: 'HIGH',
        kind: 'benchmax_hardcoded_ids',
        file,
        detail: `${ids.length} hardcoded entity IDs/download URLs added in executable source`,
      });
    }

    // 5. Hardcoded entity/override map (> 5 key-value literal entries in a non-UI/non-copy/non-i18n/non-config file)
    const isUiOrCopy = /\.(tsx|jsx)$/.test(file) || /(?:^|\/)(?:i18n|locales?|translations?|messages|copy|theme|tokens|colors)(?:\/|\.)/i.test(file);
    if (!isUiOrCopy) {
      const kvLines = [];
      for (const l of lines) {
        const code = stripInlineComment(l, ext);
        const m = code.match(/^\s*(?:\[\s*)?["']([^"'\n]{2,50})["']\s*[:,]\s*["']([^"'\n]{1,120})["']/);
        if (!m) continue;
        const [, k, v] = m;
        if (HTTP_OR_CONFIG_KEY_RE.test(k) || HTTP_OR_CONFIG_VAL_RE.test(v)) continue;
        kvLines.push(code);
      }
      if (kvLines.length >= 6 && loc <= 120) {
        flags.push({
          severity: 'HIGH',
          kind: 'hardcoded_override_map_added',
          file,
          detail: `${kvLines.length} hardcoded literal map entries added in ${loc} LOC (store entity/alias mappings in data/DB, not logic)`,
        });
      }
    }

    // 6. Sparse cherry-picked numeric map
    const sparse = detectSparseNumberKeys(text);
    if (sparse.length > 0) {
      flags.push({
        severity: 'HIGH',
        kind: 'cherry_picked_number_map',
        file,
        detail: `Sparse cherry-picked number keys added: ${JSON.stringify(sparse[0])}`,
      });
    }

    // 7. DIY retry/lease/checkpoint helper duplication in diff
    const diyHelpers = [...text.matchAll(DIY_HELPER_RE)].map((m) => m[1]);
    if (diyHelpers.length > 0) {
      flags.push({
        severity: 'MED',
        kind: 'diy_retry_or_lease_helper',
        file,
        detail: `Added custom retry/lease/checkpoint helper(s): ${diyHelpers.join(', ')} (verify shared primitive cannot be reused)`,
      });
    }

    // 8. Regex sprawl / edge-case keyword spike / dense branching
    const rx = countRegexes(lines, ext);
    const kw = countEdgeKeywords(lines, ext);
    const ifs = countBranches(lines, ext);
    if (rx >= 6) {
      flags.push({ severity: 'MED', kind: 'regex_sprawl_in_diff', file, detail: `${rx} regexes added in ${loc} LOC` });
    }
    if (kw >= 6) {
      flags.push({ severity: 'MED', kind: 'edge_case_kw_spike', file, detail: `${kw} fallback/legacy/alias/workaround markers added` });
    }
    if (loc >= 40 && ifs / Math.max(loc, 1) > 0.22 && ifs >= 14) {
      flags.push({ severity: 'MED', kind: 'dense_branching_patch', file, detail: `${ifs} branches in ${loc} added LOC (${Math.round((ifs / loc) * 100)}%)` });
    }
  }

  for (const item of pendingDeletedAssertFiles) {
    if (item.hollowed || diffTotalAddedAsserts < diffTotalRemovedAsserts) {
      flags.push({
        severity: item.hollowed || item.removedAsserts >= 5 ? 'HIGH' : 'MED',
        kind: 'test_assertions_deleted',
        file: item.file,
        detail: `Removed ${item.removedAsserts} assertion(s) with net diff assertions ${diffTotalAddedAsserts - diffTotalRemovedAsserts}`,
      });
    }
  }

  if (srcAdded >= 20 && testAdded > srcAdded * 4 && testAdded >= 250) {
    flags.push({
      severity: 'MED',
      kind: 'test_to_code_spike',
      file: '(diff total)',
      detail: `${testAdded} test LOC added vs ${srcAdded} source LOC (${(testAdded / srcAdded).toFixed(1)}x — check for fixture overfitting)`,
    });
  }

  const high = flags.filter((f) => f.severity === 'HIGH').length;
  const verdict = high >= 1 ? 'BLOCK_SLOP_REVIEW' : flags.length > 0 ? 'WARN_CHECK_EDGE_CASING' : 'CLEAN';
  const exitCode = verdict === 'BLOCK_SLOP_REVIEW' ? 2 : verdict === 'WARN_CHECK_EDGE_CASING' ? 1 : 0;

  return {
    mode: 'diff',
    baseRef: effectiveBase || '--cached',
    ...(pathScope ? { scopedPaths: pathScope.size } : {}),
    filesChanged: addedByFile.size,
    untrackedIncluded: untrackedCount,
    srcAdded,
    testAdded,
    suppressedLines,
    flags,
    verdict,
    exitCode,
  };
}

function scanRepo(opts) {
  const { repoPath: inputPath, commits, top } = opts;
  if (opts.argError) {
    return { mode: 'repo', repoPath: inputPath, error: opts.argError, verdict: 'ERROR_FAIL_CLOSED', exitCode: 2 };
  }
  let repoStat;
  try {
    repoStat = fs.statSync(inputPath);
  } catch {
    return { mode: 'repo', repoPath: inputPath, error: `Repository path does not exist: ${inputPath}`, verdict: 'ERROR_FAIL_CLOSED', exitCode: 2 };
  }
  if (!repoStat.isDirectory()) {
    return { mode: 'repo', repoPath: inputPath, error: `Repository path is not a directory: ${inputPath}`, verdict: 'ERROR_FAIL_CLOSED', exitCode: 2 };
  }
  const supportBuilt = buildSupportPathRegex(opts.supportPathsPattern);
  if (!supportBuilt.ok) {
    return { mode: 'repo', repoPath: inputPath, error: supportBuilt.error, verdict: 'ERROR_FAIL_CLOSED', exitCode: 2 };
  }
  const domainIdBuilt = buildDomainIdRegex(opts.domainIdsPattern);
  if (!domainIdBuilt.ok) {
    return { mode: 'repo', repoPath: inputPath, error: domainIdBuilt.error, verdict: 'ERROR_FAIL_CLOSED', exitCode: 2 };
  }
  const supportPathRe = supportBuilt.regex;
  const domainIdRe = domainIdBuilt.regex;
  const topRes = runGit(inputPath, ['rev-parse', '--show-toplevel']);
  const repoPath = topRes.ok && topRes.stdout.trim() ? topRes.stdout.trim() : inputPath;
  const allFiles = listRepoFiles(repoPath);
  const unreadableFiles = [];

  let srcLoc = 0;
  let supportSrcLoc = 0;
  let testLoc = 0;
  let scriptLoc = 0;
  let srcCount = 0;
  let testCount = 0;
  let scriptCount = 0;
  let totalSuppressed = 0;

  const dataBlobsInSrc = [];
  const fileMetrics = [];
  const bigTables = [];
  const yearPinnedSrc = [];
  const sparseNumberFiles = [];
  const benchmaxIdFiles = [];
  const testEnvShortcutFiles = [];
  const diyInfraFiles = [];
  const diyHelperDefs = new Map();
  const subsystemSrc = new Map();
  const subsystemTest = new Map();

  const scriptStats = {
    datedOneOff: { count: 0, loc: 0, samples: [] },
    repairCurateOther: { count: 0, loc: 0, samples: [] },
    otherScripts: { count: 0, loc: 0 },
  };

  for (const rel of allFiles) {
    const full = path.join(repoPath, rel);
    let st;
    try {
      st = fs.statSync(full);
    } catch {
      continue;
    }
    const ext = path.extname(rel).toLowerCase();

    if (SOURCE_ROOT_PREFIX_RE.test(rel) && DATA_EXTS.has(ext) && st.size >= 250 * 1024) {
      dataBlobsInSrc.push({ file: rel, bytes: st.size });
      continue;
    }
    if (st.size > 4 * 1024 * 1024) continue;

    if (isScriptFile(rel)) {
      if (!CODE_EXTS.has(ext) && ext !== '.sh') continue;
      scriptCount += 1;
      let loc = 0;
      try {
        loc = fs.readFileSync(full, 'utf8').split('\n').length;
      } catch {
        loc = 0;
      }
      scriptLoc += loc;
      const base = path.basename(rel);
      if (DATED_FILE_RE.test(base)) {
        scriptStats.datedOneOff.count += 1;
        scriptStats.datedOneOff.loc += loc;
        if (scriptStats.datedOneOff.samples.length < 8) scriptStats.datedOneOff.samples.push(rel);
      } else if (ONEOFF_SCRIPT_PREFIX_RE.test(base)) {
        scriptStats.repairCurateOther.count += 1;
        scriptStats.repairCurateOther.loc += loc;
        if (scriptStats.repairCurateOther.samples.length < 8) scriptStats.repairCurateOther.samples.push(rel);
      } else {
        scriptStats.otherScripts.count += 1;
        scriptStats.otherScripts.loc += loc;
      }
      continue;
    }

    if (isTestFile(rel)) {
      testCount += 1;
      let loc = 0;
      try {
        loc = fs.readFileSync(full, 'utf8').split('\n').length;
      } catch {
        continue;
      }
      testLoc += loc;
      const key = subsystemKey(rel);
      if (key) subsystemTest.set(key, (subsystemTest.get(key) || 0) + loc);
      continue;
    }

    if (!isSourceFile(rel)) continue;

    let text;
    try {
      text = fs.readFileSync(full, 'utf8');
    } catch {
      unreadableFiles.push(rel);
      continue;
    }
    const rawLines = text.split('\n');
    const { active: lines, suppressed } = splitActiveLines(rawLines, ext);
    totalSuppressed += suppressed;
    const activeText = lines.join('\n');
    const loc = lines.length;
    srcCount += 1;
    srcLoc += loc;
    if (supportPathRe.test(rel)) supportSrcLoc += loc;

    const key = subsystemKey(rel);
    if (key) subsystemSrc.set(key, (subsystemSrc.get(key) || 0) + loc);

    const branches = countBranches(lines, ext);
    const regexes = countRegexes(lines, ext);
    const edgeKw = countEdgeKeywords(lines, ext);
    const activeCodeText = lines.map((l) => stripInlineComment(l, ext)).join('\n');
    const benchIds = (activeCodeText.match(domainIdRe) || []).length;
    const litBranches = countLiteralBranches(lines, ext).count;
    const testEnvHits = lines.filter((l) => TEST_ENV_SHORTCUT_RE.test(stripInlineComment(l, ext))).length;

    // Density-weighted smell score so huge legitimate files don't outrank concentrated edge-case slop
    const kloc = Math.max(loc / 1000, 0.25);
    const densityBoost = (regexes * 1.8 + edgeKw * 1.5 + litBranches * 2.5) / Math.sqrt(kloc);
    const smellScore = Math.round(
      densityBoost +
        branches * 0.25 +
        benchIds * 4.0 +
        testEnvHits * 40
    );

    fileMetrics.push({ file: rel, loc, branches, regexes, edgeKw, benchIds, litBranches, testEnvHits, smellScore });

    if (testEnvHits > 0) testEnvShortcutFiles.push({ file: rel, count: testEnvHits });
    if (benchIds >= 3) benchmaxIdFiles.push({ file: rel, count: benchIds, loc });
    if (YEAR_PINNED_SRC_RE.test(path.basename(rel))) yearPinnedSrc.push({ file: rel, loc });
    const sparse = detectSparseNumberKeys(activeText);
    if (sparse.length > 0) sparseNumberFiles.push({ file: rel, gaps: sparse[0] });
    const tables = findLargeLiteralTables(lines);
    if (tables.length > 0) {
      bigTables.push({
        file: rel,
        totalSpan: tables.reduce((s, t) => s + t.span, 0),
        totalStrings: tables.reduce((s, t) => s + t.quotedStrings, 0),
        totalIds: tables.reduce((s, t) => s + t.entityIds, 0),
        totalUrls: tables.reduce((s, t) => s + t.urls, 0),
        tables,
      });
    }
    if (DIY_INFRA_TOKEN_RE.test(path.basename(rel))) {
      diyInfraFiles.push({ file: rel, loc });
    }
    for (const m of activeText.matchAll(DIY_HELPER_RE)) {
      const fn = m[1];
      if (!diyHelperDefs.has(fn)) diyHelperDefs.set(fn, []);
      diyHelperDefs.get(fn).push(rel);
    }
  }

  // Subsystem disproportion
  const subsystems = [];
  const allSubKeys = new Set([...subsystemSrc.keys(), ...subsystemTest.keys()]);
  for (const k of allSubKeys) {
    const s = subsystemSrc.get(k) || 0;
    const t = subsystemTest.get(k) || 0;
    if (s + t >= 2500 || (s >= 400 && t >= s * 2.5)) {
      subsystems.push({ subsystem: k, srcLoc: s, testLoc: t, totalLoc: s + t, testRatio: s > 0 ? Number((t / s).toFixed(2)) : null });
    }
  }
  subsystems.sort((a, b) => b.totalLoc - a.totalLoc);

  if (unreadableFiles.length > 0) {
    return {
      mode: 'repo',
      repoPath,
      error: `Incomplete scan: failed to read ${unreadableFiles.length} source file(s): ${unreadableFiles.slice(0, 5).join(', ')}`,
      verdict: 'ERROR_FAIL_CLOSED',
      exitCode: 2,
    };
  }

  // Git forensics: scoped fix-loops + per-file consecutive fix streaks (>=3 fixes within 15 commits)
  const gitForensics = { commitsScanned: 0, fixLoopScopes: [], fileFixStreaks: [], topChurnFiles: [] };
  const gitLog = runGit(repoPath, ['log', `-n`, String(commits), '--pretty=format:COMMIT|%ad|%s', '--date=short', '--name-only']);
  if (gitLog.ok && gitLog.stdout.trim()) {
    const scopeTotal = new Map();
    const scopeFix = new Map();
    const churn = new Map();
    const fileFixHistory = new Map(); // file -> array of commit indices where it was touched by a fix commit

    let commitIdx = -1;
    let currentIsFix = false;
    for (const rawLine of gitLog.stdout.split('\n')) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith('COMMIT|')) {
        commitIdx += 1;
        const msg = line.slice(line.indexOf('|', 7) + 1);
        const m = msg.match(/^(fix|perf|feat|chore|refactor|test|docs)\(([^)]+)\):/i);
        currentIsFix = /^fix(?:\([^)]+\))?:/i.test(msg);
        if (m) {
          const kind = m[1].toLowerCase();
          const scope = m[2].toLowerCase();
          if (!EXCLUDED_FIX_LOOP_SCOPES.has(scope)) {
            scopeTotal.set(scope, (scopeTotal.get(scope) || 0) + 1);
            if (kind === 'fix') scopeFix.set(scope, (scopeFix.get(scope) || 0) + 1);
          }
        }
      } else if (isSourceFile(line)) {
        if (commitIdx < 250) churn.set(line, (churn.get(line) || 0) + 1);
        if (currentIsFix) {
          if (!fileFixHistory.has(line)) fileFixHistory.set(line, []);
          fileFixHistory.get(line).push(commitIdx);
        }
      }
    }

    gitForensics.commitsScanned = commitIdx + 1;
    gitForensics.fixLoopScopes = [...scopeTotal.entries()]
      .filter(([, total]) => total >= 4)
      .map(([scope, total]) => {
        const fixes = scopeFix.get(scope) || 0;
        return { scope, fixes, total, fixPct: Math.round((fixes / total) * 100) };
      })
      .filter((x) => x.fixPct >= 65)
      .sort((a, b) => b.fixPct - a.fixPct || b.fixes - a.fixes)
      .slice(0, 12);

    // Find files with >=3 fix commits inside any 15-commit window (actual symptom patch loops)
    const streaks = [];
    for (const [file, indices] of fileFixHistory.entries()) {
      if (indices.length < 3) continue;
      let maxInWindow = 1;
      for (let i = 0; i < indices.length; i += 1) {
        let count = 1;
        for (let j = i + 1; j < indices.length && indices[j] - indices[i] <= 15; j += 1) {
          count += 1;
        }
        if (count > maxInWindow) maxInWindow = count;
      }
      if (maxInWindow >= 3) streaks.push({ file, fixesIn15Commits: maxInWindow, totalFixes: indices.length });
    }
    streaks.sort((a, b) => b.fixesIn15Commits - a.fixesIn15Commits || b.totalFixes - a.totalFixes);
    gitForensics.fileFixStreaks = streaks.slice(0, 10);

    gitForensics.topChurnFiles = [...churn.entries()]
      .filter(([, c]) => c >= 6)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([file, touches]) => ({ file, touches }));
  }

  // Calibrated 0-10 Slop & Edge-Case Risk Index (avoids saturating at 10 prematurely)
  const supportPct = srcLoc > 0 ? (supportSrcLoc / srcLoc) * 100 : 0;
  const dataBlobMb = dataBlobsInSrc.reduce((s, d) => s + d.bytes, 0) / (1024 * 1024);
  const diyInfraLoc = diyInfraFiles.reduce((s, f) => s + f.loc, 0);
  const duplicatedHelpers = [...diyHelperDefs.entries()].filter(([, files]) => files.length >= 2).map(([fn, files]) => ({ fn, files }));
  const highSmellCount = fileMetrics.filter((m) => m.smellScore >= 140).length;
  const hardcodeSignals =
    testEnvShortcutFiles.length * 3 +
    benchmaxIdFiles.length * 1.5 +
    sparseNumberFiles.length * 1.5 +
    yearPinnedSrc.length +
    bigTables.filter((t) => t.totalStrings >= 80 || t.totalIds > 0 || t.totalUrls >= 5).length * 0.7;

  const scores = {
    support_overhead: Math.min(10, Number((supportPct / 6.0).toFixed(1))),
    hardcoded_benchmax: Math.min(10, Number((hardcodeSignals * 0.8).toFixed(1))),
    edge_case_hotspots: Math.min(10, Number((highSmellCount * 0.8).toFixed(1))),
    script_graveyard: Math.min(10, Number((Math.log2(1 + scriptStats.datedOneOff.count * 2 + scriptStats.repairCurateOther.count) * 1.15).toFixed(1))),
    data_in_source: Math.min(10, Number((dataBlobMb >= 50 ? 10 : Math.sqrt(dataBlobMb) * 1.4).toFixed(1))),
    diy_infra_clones: Math.min(10, Number((duplicatedHelpers.length * 1.5 + (diyInfraLoc / 4000)).toFixed(1))),
    git_fix_loops: Math.min(10, Number((gitForensics.fixLoopScopes.length * 0.8 + gitForensics.fileFixStreaks.length * 0.9).toFixed(1))),
  };
  const overallRisk = Number(
    (Object.values(scores).reduce((a, b) => a + b, 0) / Object.keys(scores).length).toFixed(1)
  );
  const verdict = overallRisk >= 7.0 ? 'ARCHITECTURAL_RESET' : overallRisk >= 3.5 ? 'TRIM_SLOP' : 'CLEAN';

  fileMetrics.sort((a, b) => b.smellScore - a.smellScore);
  bigTables.sort((a, b) => b.totalSpan - a.totalSpan);
  dataBlobsInSrc.sort((a, b) => b.bytes - a.bytes);
  diyInfraFiles.sort((a, b) => b.loc - a.loc);

  return {
    mode: 'repo',
    repoPath,
    verdict,
    summary: {
      srcFiles: srcCount,
      srcLoc,
      supportSrcLoc,
      supportSrcPct: Number(supportPct.toFixed(1)),
      testFiles: testCount,
      testLoc,
      scriptFiles: scriptCount,
      scriptLoc,
      dataBlobsInSrcCount: dataBlobsInSrc.length,
      dataBlobsInSrcMb: Number(dataBlobMb.toFixed(2)),
      diyInfraFilesCount: diyInfraFiles.length,
      diyInfraLoc,
      duplicatedHelpersCount: duplicatedHelpers.length,
      suppressedLines: totalSuppressed,
      overallRisk,
      scores,
    },
    hotspots: fileMetrics.slice(0, top),
    hardcodedTables: bigTables.slice(0, top),
    benchmaxSignals: {
      testEnvShortcutFiles: testEnvShortcutFiles.slice(0, 10),
      hardcodedIdFiles: benchmaxIdFiles.slice(0, 10),
      sparseNumberFiles: sparseNumberFiles.slice(0, 10),
      yearPinnedSrc: yearPinnedSrc.slice(0, 15),
    },
    subsystems: subsystems.slice(0, top),
    scriptGraveyard: scriptStats,
    dataBlobsInSrc: dataBlobsInSrc.slice(0, 10).map((d) => ({ file: d.file, mb: Number((d.bytes / (1024 * 1024)).toFixed(2)) })),
    diyInfra: {
      topFiles: diyInfraFiles.slice(0, 12),
      duplicatedHelpers,
    },
    gitForensics,
  };
}

function printMarkdown(report) {
  if (report.mode === 'diff') {
    console.log(`# Anti-AI Code Slop Diff Gate (${report.baseRef})`);
    if (report.error) {
      console.log(`Verdict: **${report.verdict}**\nError: ${report.error}`);
      return;
    }
    console.log(`Verdict: **${report.verdict}** | Files: ${report.filesChanged} (${report.untrackedIncluded} untracked)${report.scopedPaths ? ` | scoped to ${report.scopedPaths} paths` : ''} | +${report.srcAdded || 0} src LOC / +${report.testAdded || 0} test LOC${report.suppressedLines ? ` | ${report.suppressedLines} slop-ok` : ''}`);
    if (report.flags.length === 0) {
      console.log('\nNo benchmaxxing, edge-casing, test-weakening, or one-off script flags detected in diff.');
      return;
    }
    console.log('\n## Flags');
    for (const f of report.flags) {
      console.log(`- [${f.severity}] \`${f.kind}\` — \`${f.file}\`: ${f.detail}`);
    }
    return;
  }

  if (report.error) {
    console.log(`# Anti-AI Code Slop & Edge-Case Audit — ${path.basename(report.repoPath)}`);
    console.log(`Verdict: **${report.verdict}**\nError: ${report.error}`);
    return;
  }

  const s = report.summary;
  console.log(`# Anti-AI Code Slop & Edge-Case Audit — ${path.basename(report.repoPath)}`);
  console.log(`Overall Slop/Edge-Case Risk: **${s.overallRisk} / 10** | Verdict: **${report.verdict}**`);
  console.log(`- Source: ${s.srcFiles} files / ${s.srcLoc.toLocaleString()} LOC (support/scraper/heuristic paths: ${s.supportSrcPct}%)`);
  console.log(`- Tests: ${s.testFiles} files / ${s.testLoc.toLocaleString()} LOC | Scripts: ${s.scriptFiles} files / ${s.scriptLoc.toLocaleString()} LOC`);
  console.log(`- Non-code data blobs in src/: ${s.dataBlobsInSrcCount} files (${s.dataBlobsInSrcMb} MB)`);
  console.log(`- DIY queue/runner/sync/resolver files: ${s.diyInfraFilesCount} files (${s.diyInfraLoc.toLocaleString()} LOC, ${s.duplicatedHelpersCount} duplicated retry/lease helpers)`);
  if (s.suppressedLines) console.log(`- Suppressed lines (\`slop-ok\`): ${s.suppressedLines}`);

  console.log('\n## Dimension Scores (0–10)');
  for (const [k, v] of Object.entries(s.scores)) {
    console.log(`- ${k}: ${v}/10`);
  }

  console.log('\n## Top Edge-Case & Branching Hotspots');
  for (const h of report.hotspots.slice(0, 12)) {
    console.log(`- [score ${h.smellScore}] \`${h.file}\` (${h.loc} LOC, ${h.branches} branches, ${h.regexes} regex, ${h.edgeKw} edge-kw${h.benchIds ? `, ${h.benchIds} hardcoded-ids` : ''}${h.litBranches ? `, ${h.litBranches} literal-branches` : ''}${h.testEnvHits ? `, ${h.testEnvHits} test-env-shortcuts` : ''})`);
  }

  console.log('\n## Benchmaxxing & Hardcoded Special-Case Signals');
  if (report.benchmaxSignals.testEnvShortcutFiles.length) {
    console.log('- Production test-env shortcuts: ' + report.benchmaxSignals.testEnvShortcutFiles.map((x) => `\`${x.file}\` (${x.count})`).join(', '));
  }
  if (report.benchmaxSignals.hardcodedIdFiles.length) {
    console.log('- Hardcoded external IDs/URLs in src/: ' + report.benchmaxSignals.hardcodedIdFiles.map((x) => `\`${x.file}\` (${x.count})`).join(', '));
  }
  if (report.benchmaxSignals.sparseNumberFiles.length) {
    console.log('- Sparse cherry-picked number maps: ' + report.benchmaxSignals.sparseNumberFiles.map((x) => `\`${x.file}\` (${JSON.stringify(x.gaps)})`).join(', '));
  }
  if (report.benchmaxSignals.yearPinnedSrc.length) {
    console.log('- Year-pinned code files in src/: ' + report.benchmaxSignals.yearPinnedSrc.map((x) => `\`${x.file}\` (${x.loc}L)`).join(', '));
  }
  for (const t of report.hardcodedTables.slice(0, 8)) {
    const names = t.tables.slice(0, 4).map((x) => `${x.name}:L${x.line}(${x.span}L)`).join(', ');
    console.log(`- Large table \`${t.file}\` (${t.totalSpan}L, ${t.totalStrings} strings${t.totalIds ? `, ${t.totalIds} IDs` : ''}${t.totalUrls ? `, ${t.totalUrls} URLs` : ''}): ${names}`);
  }

  console.log('\n## Subsystem Disproportion (src + tests)');
  for (const sub of report.subsystems.slice(0, 10)) {
    console.log(`- \`${sub.subsystem}\`: ${sub.totalLoc.toLocaleString()} LOC (${sub.srcLoc.toLocaleString()} src + ${sub.testLoc.toLocaleString()} tests${sub.testRatio ? `, ${sub.testRatio}x test/src` : ''})`);
  }

  console.log('\n## Script Graveyard');
  const g = report.scriptGraveyard;
  console.log(`- Dated one-off scripts: ${g.datedOneOff.count} files (${g.datedOneOff.loc.toLocaleString()} LOC)`);
  console.log(`- Undated repair/curate/patch scripts: ${g.repairCurateOther.count} files (${g.repairCurateOther.loc.toLocaleString()} LOC)`);
  if (g.datedOneOff.samples.length) {
    console.log(`  Samples: ${g.datedOneOff.samples.slice(0, 5).join(', ')}`);
  }

  if (report.dataBlobsInSrc.length) {
    console.log('\n## Non-Code Data Blobs Inside Source Tree');
    for (const d of report.dataBlobsInSrc.slice(0, 8)) {
      console.log(`- \`${d.file}\` (${d.mb} MB)`);
    }
  }

  if (report.diyInfra.duplicatedHelpers.length) {
    console.log('\n## Duplicated Retry / Lease / Checkpoint Helpers');
    for (const d of report.diyInfra.duplicatedHelpers.slice(0, 8)) {
      console.log(`- \`${d.fn}\`: ${d.files.join(', ')}`);
    }
  }

  if (report.gitForensics.fixLoopScopes.length || report.gitForensics.fileFixStreaks.length || report.gitForensics.topChurnFiles.length) {
    console.log(`\n## Git Forensics (last ${report.gitForensics.commitsScanned} commits)`);
    if (report.gitForensics.fixLoopScopes.length) {
      console.log('- Fix-loop scopes (>=65% fix): ' + report.gitForensics.fixLoopScopes.map((x) => `\`${x.scope}\` ${x.fixPct}% (${x.fixes}/${x.total})`).join(', '));
    }
    if (report.gitForensics.fileFixStreaks.length) {
      console.log('- File fix streaks (>=3 fixes in 15 commits): ' + report.gitForensics.fileFixStreaks.slice(0, 6).map((x) => `\`${x.file}\` (${x.fixesIn15Commits}/15, ${x.totalFixes} total)`).join(', '));
    }
    if (report.gitForensics.topChurnFiles.length) {
      console.log('- Top churn source files: ' + report.gitForensics.topChurnFiles.slice(0, 8).map((x) => `\`${x.file}\` (${x.touches}x)`).join(', '));
    }
  }
}

const opts = parseArgs(process.argv.slice(2));
const report = opts.diff ? scanDiff(opts) : scanRepo(opts);
if (opts.json) console.log(JSON.stringify(report, null, 2));
else printMarkdown(report);
if (report.verdict === 'ERROR_FAIL_CLOSED') {
  process.exitCode = report.exitCode || 2;
} else if (report.mode === 'diff' && !opts.noFail && report.exitCode) {
  process.exitCode = report.exitCode;
}
