import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('tests/todomvc');
if (!fs.existsSync(root)) {
  console.error(`Missing directory: ${root}`);
  process.exit(2);
}

const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && /\.spec\.[cm]?tsx?$/.test(entry.name)) files.push(full);
  }
}
walk(root);

if (files.length < 3) {
  console.error(`FAIL: expected at least 3 spec files; found ${files.length}`);
  process.exitCode = 1;
}

const checks = [
  ['fixed wait', /\.waitForTimeout\s*\(/, 'Avoid fixed waits / page.waitForTimeout().'],
  ['skip/fixme', /\btest\.(skip|fixme)\s*\(/, 'Review skip/fixme; do not hide failures.'],
  ['direct test import', /from\s+['"]@playwright\/test['"]/, "Certification specs should import test/expect from '../fixtures' after grid fixture is added."],
  ['non-awaited expect', /(?<!await\s)expect\s*\(/, 'Inspect assertions: Playwright expect should normally be awaited.']
];

let failed = false;
for (const file of files) {
  const source = fs.readFileSync(file, 'utf8');
  console.log(`\n${path.relative(process.cwd(), file)}`);
  for (const [name, regex, message] of checks) {
    const hit = regex.test(source);
    const status = hit ? 'WARN' : 'PASS';
    console.log(`  ${status}: ${name}${hit ? ` — ${message}` : ''}`);
    if (hit && name === 'fixed wait') failed = true;
  }
  if (!/getByRole\s*\(|getByLabel\s*\(|getByPlaceholder\s*\(/.test(source)) {
    console.log('  WARN: no obvious role/label/placeholder locator found; inspect manually.');
  }
  if (!/await\s+expect\s*\(/.test(source)) {
    console.log('  WARN: no obvious awaited web-first assertion found; inspect manually.');
  }
}
console.log(`\nScanned ${files.length} spec file(s). This is a heuristic check, not human review.`);
if (failed) process.exitCode = 1;
