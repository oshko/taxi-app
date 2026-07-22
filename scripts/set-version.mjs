#!/usr/bin/env node
/**
 * Set the version across the whole monorepo.
 *
 *   npm run version:set 0.2.0
 *
 * Updates every workspace package.json plus packages/shared/src/version.ts, so
 * the number reported by GET /api/health can never drift from the number in the
 * manifests. A test asserts they match, so a partial bump fails CI.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const MANIFESTS = [
  'package.json',
  'packages/shared/package.json',
  'packages/design-system/package.json',
  'apps/api/package.json',
  'apps/web/package.json',
];

const VERSION_TS = 'packages/shared/src/version.ts';

const version = process.argv[2];

if (!version) {
  console.error('Usage: npm run version:set <version>   e.g. npm run version:set 0.2.0');
  process.exit(1);
}

// Semver, optionally with a prerelease tag (0.2.0-rc.1).
if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(version)) {
  console.error(`"${version}" is not a valid semver version.`);
  process.exit(1);
}

let changed = 0;

for (const rel of MANIFESTS) {
  const file = path.join(ROOT, rel);
  const raw = await readFile(file, 'utf8');
  const pkg = JSON.parse(raw);
  if (pkg.version === version) continue;

  // Rewrite the version line in place rather than re-serialising, so key order
  // and formatting stay exactly as they were.
  const updated = raw.replace(
    /^(\s*"version"\s*:\s*)"[^"]*"/m,
    (_m, prefix) => `${prefix}"${version}"`,
  );
  if (updated === raw) {
    console.error(`Could not find a "version" field in ${rel}`);
    process.exit(1);
  }
  await writeFile(file, updated);
  console.log(`  ${rel}  ${pkg.version} → ${version}`);
  changed++;
}

const versionFile = path.join(ROOT, VERSION_TS);
const src = await readFile(versionFile, 'utf8');
const updatedSrc = src.replace(/export const VERSION = '[^']*';/, `export const VERSION = '${version}';`);
if (updatedSrc === src && !src.includes(`'${version}'`)) {
  console.error(`Could not find the VERSION constant in ${VERSION_TS}`);
  process.exit(1);
}
if (updatedSrc !== src) {
  await writeFile(versionFile, updatedSrc);
  console.log(`  ${VERSION_TS}  → ${version}`);
  changed++;
}

console.log(
  changed === 0
    ? `Already at ${version}.`
    : `\nNow at ${version}. Next: update CHANGELOG.md, commit, then tag v${version}.`,
);
