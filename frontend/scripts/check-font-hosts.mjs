#!/usr/bin/env node
// Fails if any built file references a third-party font host.
// ponytail: plain recursive scan, no deps. Usage: node scripts/check-font-hosts.mjs [dir ...]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BLOCKED = /fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|p\.typekit\.net|fonts\.bunny\.net|kit\.fontawesome\.com|use\.fontawesome\.com|fast\.fonts\.net|cloud\.typography\.com/;
const TEXT = /\.(html?|css|m?js|cjs|json|svg|txt|map)$/;
const roots = process.argv.slice(2).length ? process.argv.slice(2) : ['dist'];
const hits = [];

function scan(path) {
  if (statSync(path).isDirectory()) return readdirSync(path).forEach((f) => f !== 'node_modules' && scan(join(path, f)));
  if (!TEXT.test(path)) return;
  const m = readFileSync(path, 'utf8').match(BLOCKED);
  if (m) hits.push(`${path}: ${m[0]}`);
}

for (const r of roots) scan(r);
if (hits.length) {
  console.error('Third-party font host found:\n' + hits.join('\n'));
  process.exit(1);
}
console.log(`check-font-hosts: clean (${roots.join(', ')})`);
