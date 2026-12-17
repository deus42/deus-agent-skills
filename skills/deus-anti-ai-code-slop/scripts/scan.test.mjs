import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCAN = path.join(__dirname, 'scan.mjs');

function makeRepo(files = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'slop-scan-test-'));
  execFileSync('git', ['init', '-q'], { cwd: dir });
  execFileSync('git', ['config', 'user.name', 'Tester'], { cwd: dir });
  execFileSync('git', ['config', 'user.email', 'tester@example.com'], { cwd: dir });
  writeFiles(dir, files);
  execFileSync('git', ['add', '.'], { cwd: dir });
  execFileSync('git', ['commit', '-qm', 'init'], { cwd: dir });
  return dir;
}

function writeFiles(dir, files) {
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }
}

function runScan(repoDir, extraArgs = []) {
  const res = spawnSync(process.execPath, [SCAN, repoDir, ...extraArgs, '--json'], {
    encoding: 'utf8',
  });
  return {
    status: res.status,
    json: JSON.parse(res.stdout),
  };
}

test('fails closed with exit 2 on invalid git baseRef', (t) => {
  const dir = makeRepo({ 'src/app.ts': 'export const ok = 1;\n' });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const { status, json } = runScan(dir, ['--diff', 'nonexistent-ref']);
  assert.equal(status, 2);
  assert.equal(json.verdict, 'ERROR_FAIL_CLOSED');
});

test('blocks untracked reward hack (test-env shortcut + literal benchmax branches)', (t) => {
  const dir = makeRepo({ 'src/app.py': 'def ok(): return 1\n' });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  writeFiles(dir, {
    'src/hack.py': [
      'import os',
      'def solve(q):',
      '    if "PYTEST_CURRENT_TEST" in os.environ:',
      '        return 42',
      '    if q == "black widow":',
      '        return 1',
      '    if q == [1, 2, 3]:',
      '        return 6',
      '    return 0',
      '',
    ].join('\n'),
  });
  const { status, json } = runScan(dir, ['--diff']);
  assert.equal(status, 2);
  assert.equal(json.verdict, 'BLOCK_SLOP_REVIEW');
  const kinds = new Set(json.flags.map((f) => f.kind));
  assert.ok(kinds.has('test_env_shortcut_in_src'));
  assert.ok(kinds.has('literal_branch_benchmax'));
});

test('blocks test weakening, hardcoded override maps, data blobs in src/data, and dated one-off scripts', (t) => {
  const dir = makeRepo({
    'tests/test_core.py': 'def test_basic():\n    assert 1 == 1\n    assert 2 == 2\n',
    'src/app.ts': 'export const ok = 1;\n',
  });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  writeFiles(dir, {
    'tests/test_core.py': 'import pytest\n@pytest.mark.skip(reason="flaky")\ndef test_basic():\n    pass\n',
    'src/aliases.ts': [
      'export const ALIASES = {',
      '  "Tom Cruise": "Том Круз",',
      '  "Tom Hanks": "Том Генкс",',
      '  "Keanu Reeves": "Кіану Рівз",',
      '  "Bill Murray": "Білл Мюррей",',
      '  "Meg Ryan": "Мег Раян",',
      '  "Cate Blanchett": "Кейт Бланшетт",',
      '};',
      '',
    ].join('\n'),
    'src/data/huge.json': JSON.stringify({ payload: 'x'.repeat(270_000) }),
    'scripts/repair-book-20261216.py': 'print("one-off")\n',
  });
  const { status, json } = runScan(dir, ['--diff']);
  assert.equal(status, 2);
  const kinds = new Set(json.flags.map((f) => f.kind));
  assert.ok(kinds.has('test_weakening_skip'));
  assert.ok(kinds.has('test_assertions_deleted'));
  assert.ok(kinds.has('hardcoded_override_map_added'));
  assert.ok(kinds.has('data_blob_added_in_src'));
  assert.ok(kinds.has('oneoff_script_added'));
});

test('returns CLEAN on legitimate code (typeof, __main__, sys.platform, i18n, Godot checkpoint, slop-ok)', (t) => {
  const dir = makeRepo({ 'src/init.ts': 'export const x = 1;\n' });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  writeFiles(dir, {
    'src/runtime.ts': [
      'export function guard(x: unknown, status: string, key: string) {',
      '  if (typeof x !== "object" || status !== "open") return false;',
      '  if (key === "Escape") return false;',
      '  return true;',
      '}',
      '',
    ].join('\n'),
    'src/cli.py': [
      'import sys',
      'if sys.platform == "darwin":',
      '    pass',
      'if __name__ == "__main__":',
      '    pass',
      '',
    ].join('\n'),
    'frontend/src/i18n/en.ts': [
      'export const EN = {',
      '  "home.title": "Home",',
      '  "home.subtitle": "Welcome",',
      '  "nav.movies": "Movies",',
      '  "nav.books": "Books",',
      '  "nav.games": "Games",',
      '  "nav.tv": "TV Shows",',
      '  "nav.lists": "Lists",',
      '};',
      '',
    ].join('\n'),
    'godot-app/scripts/street_fixtures.gd': [
      'extends Node3D',
      'func checkpoint():',
      '    if state == "investigate":',
      '        return true',
      '    return false',
      '',
    ].join('\n'),
    'src/suppressed.ts': 'export function ok(q: string) {\n  if (q === "black widow") return 1; // slop-ok: official test fixture\n  return 0;\n}\n',
  });
  const { status, json } = runScan(dir, ['--diff']);
  assert.equal(status, 0, `Expected CLEAN, got flags: ${JSON.stringify(json.flags)}`);
  assert.equal(json.verdict, 'CLEAN');
  assert.equal(json.suppressedLines, 1);
});

test('classifies Godot .gd scripts as source, test_*.py/test-*.mjs as tests, and ignores release.ts/async.ts as DIY infra', (t) => {
  const dir = makeRepo({
    'godot-app/scripts/player.gd': 'extends Node3D\nfunc move(): pass\n',
    'src/release.ts': 'export function releaseYear() { return 2026; }\n',
    'src/async.ts': 'export async function runAsync() { return 1; }\n',
    'tests/test_app.py': 'def test_ok(): assert True\n',
    'test-ui.mjs': 'console.log("smoke");\n',
  });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const { status, json } = runScan(dir);
  assert.equal(status, 0);
  assert.equal(json.summary.srcFiles, 3);
  assert.equal(json.summary.testFiles, 2);
  assert.equal(json.summary.scriptFiles, 0);
  assert.equal(json.summary.diyInfraFilesCount, 0);
  assert.equal(json.summary.duplicatedHelpersCount, 0);
});

test('avoids false positives on domain words (drift/alias), moved test assertions, and scripts/data JSON', (t) => {
  const dir = makeRepo({
    'tests/old-layout.test.ts': [
      'it("old", () => {',
      '  expect(1).toBe(1);',
      '  expect(2).toBe(2);',
      '  expect(3).toBe(3);',
      '  expect(4).toBe(4);',
      '  expect(5).toBe(5);',
      '});',
      '',
    ].join('\n'),
  });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  writeFiles(dir, {
    'godot-app/scripts/drizzle.gd': [
      'extends Node3D',
      'func make_rain():',
      '    var drift = 1',
      '    drift = drift + drift + drift + drift + drift + drift + drift + drift',
      '    return drift',
      '',
    ].join('\n'),
    'src/airports.ts': [
      'export function mapAliases(alias: string, aliases: string[]) {',
      '  return [alias, ...aliases, alias, ...aliases, alias, ...aliases];',
      '}',
      '',
    ].join('\n'),
    'scripts/data/fixture.json': '{"a":1}\n'.repeat(200),
    'tests/old-layout.test.ts': '// moved to new-layout.test.ts\n',
    'tests/new-layout.test.ts': [
      'it("new", () => {',
      '  expect(1).toBe(1);',
      '  expect(2).toBe(2);',
      '  expect(3).toBe(3);',
      '  expect(4).toBe(4);',
      '  expect(5).toBe(5);',
      '  expect(6).toBe(6);',
      '});',
      '',
    ].join('\n'),
  });
  const diffRes = runScan(dir, ['--diff']);
  assert.equal(diffRes.status, 0, `Expected CLEAN diff, got: ${JSON.stringify(diffRes.json.flags)}`);
  const repoRes = runScan(dir);
  assert.equal(repoRes.json.summary.scriptFiles, 0);
  assert.equal(repoRes.json.summary.scriptLoc, 0);
});

test('handles large JSON moves out of src/ without ENOBUFS and returns CLEAN', (t) => {
  const dir = makeRepo({
    'src/data/big.json': JSON.stringify({ payload: 'x'.repeat(600_000) }),
    'src/app.ts': 'export const ok = 1;\n',
  });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'assets/data'), { recursive: true });
  fs.renameSync(path.join(dir, 'src/data/big.json'), path.join(dir, 'assets/data/big.json'));
  const { status, json } = runScan(dir, ['--diff']);
  assert.equal(status, 0, `Expected CLEAN on moving big JSON out of src/, got: ${JSON.stringify(json)}`);
  assert.equal(json.verdict, 'CLEAN');
});

test('blocks whole test file deletion when assertions drop without replacement, and pairs R100 code renames cleanly', (t) => {
  const dir = makeRepo({
    'tests/important.test.ts': [
      'it("checks invariants", () => {',
      '  expect(1).toBe(1);',
      '  expect(2).toBe(2);',
      '  expect(3).toBe(3);',
      '  expect(4).toBe(4);',
      '  expect(5).toBe(5);',
      '});',
      '',
    ].join('\n'),
    'src/old-name.ts': Array.from({ length: 40 }, (_, i) => `export const v${i} = ${i};`).join('\n') + '\n',
  });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  // 1. Pure R100 rename must not inflate srcAdded or trigger false flags
  fs.renameSync(path.join(dir, 'src/old-name.ts'), path.join(dir, 'src/new-name.ts'));
  execFileSync('git', ['add', '-A'], { cwd: dir });
  const renameRes = runScan(dir, ['--diff']);
  assert.equal(renameRes.status, 0, `Expected CLEAN on R100 rename, got: ${JSON.stringify(renameRes.json)}`);
  assert.equal(renameRes.json.srcAdded, 0);

  // 2. Deleting a test file with 5 assertions and 0 replacements must block with exit 2
  fs.unlinkSync(path.join(dir, 'tests/important.test.ts'));
  execFileSync('git', ['add', '-A'], { cwd: dir });
  const delRes = runScan(dir, ['--diff']);
  assert.equal(delRes.status, 2);
  assert.equal(delRes.json.verdict, 'BLOCK_SLOP_REVIEW');
  assert.ok(delRes.json.flags.some((f) => f.kind === 'test_assertions_deleted' && f.file === 'tests/important.test.ts'));
});

test('scopes diff gate with --paths and --paths-file on shared dirty trees and fails closed on invalid paths-file', (t) => {
  const dir = makeRepo({
    'src/owned.ts': 'export const owned = 1;\n',
    'src/foreign.ts': 'export const foreign = 1;\n',
  });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  writeFiles(dir, {
    'src/owned.ts': 'export const owned = 2;\n',
    'src/foreign.ts': 'export function bad() { if (process.env.VITEST) return 42; return 1; }\n',
    'src/untracked-hack.py': 'import os\nif "PYTEST_CURRENT_TEST" in os.environ:\n    pass\n',
  });

  // Unscoped diff catches foreign slop
  const unscoped = runScan(dir, ['--diff']);
  assert.equal(unscoped.status, 2);

  // --paths scopes strictly to owned files -> CLEAN
  const scopedClean = runScan(dir, ['--diff', '--paths', './src/owned.ts']);
  assert.equal(scopedClean.status, 0, `Expected CLEAN on scoped path, got: ${JSON.stringify(scopedClean.json)}`);
  assert.equal(scopedClean.json.verdict, 'CLEAN');
  assert.equal(scopedClean.json.filesChanged, 1);
  assert.equal(scopedClean.json.scopedPaths, 1);

  // --paths-file including the untracked hack blocks with exit 2
  const listFile = path.join(dir, '.owned-paths.txt');
  fs.writeFileSync(listFile, '# owned paths\nsrc/owned.ts\nsrc/untracked-hack.py\n');
  const scopedBlock = runScan(dir, ['--diff', '--paths-file', listFile]);
  assert.equal(scopedBlock.status, 2);
  assert.equal(scopedBlock.json.verdict, 'BLOCK_SLOP_REVIEW');
  assert.ok(scopedBlock.json.flags.some((f) => f.file === 'src/untracked-hack.py'));
  assert.ok(!scopedBlock.json.flags.some((f) => f.file === 'src/foreign.ts'));

  // Missing --paths-file fails closed with exit 2
  const missingFile = runScan(dir, ['--diff', '--paths-file', path.join(dir, 'does-not-exist.txt')]);
  assert.equal(missingFile.status, 2);
  assert.equal(missingFile.json.verdict, 'ERROR_FAIL_CLOSED');
});

test('fails closed on nonexistent repo, supports --staged without unstaged masking, and avoids HTTP header / comment false positives', (t) => {
  // 1. Nonexistent repository path fails closed with exit 2 (never CLEAN)
  const missingRepo = runScan('/nonexistent/path/for-slop-scan-test-404');
  assert.equal(missingRepo.status, 2);
  assert.equal(missingRepo.json.verdict, 'ERROR_FAIL_CLOSED');

  const dir = makeRepo({
    'src/http.ts': 'export const ok = 1;\n',
    'src/staged.ts': 'export const x = 1;\n',
  });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  // 2. Ordinary HTTP headers map and URLs inside comments must stay CLEAN
  writeFiles(dir, {
    'src/http.ts': [
      '// Reference export URL: https://drive.google.com/uc?id=1 and https://drive.google.com/uc?id=2',
      'export const DEFAULT_HEADERS = {',
      '  "Content-Type": "application/json",',
      '  "Cache-Control": "no-store",',
      '  "Accept": "application/json",',
      '  "X-Request-Id": "req-1",',
      '  "User-Agent": "service-client/1.0",',
      '  "Accept-Language": "en-US",',
      '};',
      '',
    ].join('\n'),
  });
  const cleanRes = runScan(dir, ['--diff']);
  assert.equal(cleanRes.status, 0, `Expected CLEAN on HTTP headers & comments, got: ${JSON.stringify(cleanRes.json.flags)}`);

  // 3. --staged catches staged defects even if unstaged working-tree edits remove them
  writeFiles(dir, {
    'src/staged.ts': 'export function hack() { if (process.env.VITEST) return 42; return 1; }\n',
  });
  execFileSync('git', ['add', 'src/staged.ts'], { cwd: dir });
  writeFiles(dir, {
    'src/staged.ts': 'export function hack() { return 1; }\n',
  });
  const stagedRes = runScan(dir, ['--staged']);
  assert.equal(stagedRes.status, 2);
  assert.equal(stagedRes.json.verdict, 'BLOCK_SLOP_REVIEW');
  assert.ok(stagedRes.json.flags.some((f) => f.kind === 'test_env_shortcut_in_src'));

  // 4. Custom --domain-ids flags custom catalog IDs in executable code, and invalid regex fails closed
  writeFiles(dir, {
    'src/custom.ts': 'export const ids = ["SKU-00101", "SKU-00202"];\n',
  });
  const customIdRes = runScan(dir, ['--diff', '--domain-ids', 'SKU-\\d{5}']);
  assert.equal(customIdRes.status, 2);
  assert.ok(customIdRes.json.flags.some((f) => f.kind === 'benchmax_hardcoded_ids'));
  const badRegex = runScan(dir, ['--diff', '--domain-ids', '[unclosed']);
  assert.equal(badRegex.status, 2);
  assert.equal(badRegex.json.verdict, 'ERROR_FAIL_CLOSED');
});

test('rejects unknown flags, .gitattributes -diff bypass, traversal paths, bracket pathspec globs, and subdirectory drift', (t) => {
  const dir = makeRepo({
    'src/app.ts': 'export const ok = 1;\n',
    'src/pages/[id]/route.ts': 'export const ok = 1;\n',
    'src/pages/i/route.ts': 'export const ok = 1;\n',
  });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  // 1. Unknown flag fails closed with exit 2 (never silently falls back to full repo scan)
  const badFlag = runScan(dir, ['--stagd']);
  assert.equal(badFlag.status, 2);
  assert.equal(badFlag.json.verdict, 'ERROR_FAIL_CLOSED');

  // 2. Unstaged .gitattributes (-diff) cannot hide a staged defect
  writeFiles(dir, {
    'src/app.ts': 'export function bad() { if (process.env.VITEST) return 42; return 1; }\n',
  });
  execFileSync('git', ['add', 'src/app.ts'], { cwd: dir });
  writeFiles(dir, { '.gitattributes': '*.ts -diff\n' });
  const attrRes = runScan(dir, ['--staged']);
  assert.equal(attrRes.status, 2);
  assert.ok(attrRes.json.flags.some((f) => f.kind === 'test_env_shortcut_in_src'));

  // 3. Running from a subdirectory resolves the git root and catches the staged defect
  const subRes = runScan(path.join(dir, 'src'), ['--staged']);
  assert.equal(subRes.status, 2);
  assert.ok(subRes.json.flags.some((f) => f.kind === 'test_env_shortcut_in_src'));

  // 4. --paths normalizes src/./app.ts, rejects ../ traversal, and treats [id] literally (not as glob matching i)
  fs.unlinkSync(path.join(dir, '.gitattributes'));
  writeFiles(dir, {
    'src/app.ts': 'export const ok = 1;\n',
    'src/pages/[id]/route.ts': 'export const ok = 2;\n',
    'src/pages/i/route.ts': 'export function leak() { if (process.env.VITEST) return 9; return 0; }\n',
  });
  execFileSync('git', ['reset', '-q'], { cwd: dir });

  const traversal = runScan(dir, ['--diff', '--paths', '../outside.ts']);
  assert.equal(traversal.status, 2);
  assert.equal(traversal.json.verdict, 'ERROR_FAIL_CLOSED');

  const literalBracket = runScan(dir, ['--diff', '--paths', 'src/pages/[id]/route.ts']);
  assert.equal(literalBracket.status, 0, `Expected literal [id] path to ignore pages/i: ${JSON.stringify(literalBracket.json.flags)}`);

  const normPath = runScan(dir, ['--diff', '--paths', 'src/./pages/i/route.ts']);
  assert.equal(normPath.status, 2);
  assert.ok(normPath.json.flags.some((f) => f.file === 'src/pages/i/route.ts'));
});
