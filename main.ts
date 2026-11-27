// Entry point for news-image-20261127 (make.fun bounty, 27 November 2026 UTC).
// Copies the pre-rendered 1024x1024 entry.png to MAKEFUN_OUTPUT_DIR
// (default /output) and verifies PNG magic, the 1 MiB cap and sha256.
// Deterministic and offline: no network access at run time.
import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, 'output', 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const dest = join(outDir, 'entry.png');

mkdirSync(outDir, { recursive: true });
copyFileSync(src, dest);

const bytes = readFileSync(dest);
const sha = createHash('sha256').update(bytes).digest('hex');
const { size } = statSync(dest);
if (size > 1024 * 1024) throw new Error(`entry.png too large: ${size} bytes > 1 MiB`);
if (bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error('entry.png is not a PNG');

console.log(`entry.png -> ${dest}`);
console.log(`size: ${size} bytes`);
console.log(`sha256: ${sha}`);
