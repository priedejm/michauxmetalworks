#!/usr/bin/env node
// Generate responsive AVIF + WebP variants for large images in public/assets.
// Idempotent: skips outputs newer than the source.

import { readdir, stat, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, parse, relative, dirname } from 'node:path';
import sharp from 'sharp';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\//, '');
const ASSETS_DIR = join(process.cwd(), 'public', 'assets');
const WIDTHS = [480, 960, 1440, 1920];
const SIZE_THRESHOLD_BYTES = 100 * 1024;
const SOURCE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const VARIANT_SUFFIX = /-(?:480|960|1440|1920)\.(?:avif|webp)$/;

async function* walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

async function isStale(source, output) {
  if (!existsSync(output)) return true;
  const [s, o] = await Promise.all([stat(source), stat(output)]);
  return s.mtimeMs > o.mtimeMs;
}

async function generateVariants(source) {
  const { dir, name, ext } = parse(source);
  if (!SOURCE_EXTS.has(ext.toLowerCase())) return;
  if (VARIANT_SUFFIX.test(source)) return;

  const stats = await stat(source);
  if (stats.size < SIZE_THRESHOLD_BYTES) return;

  const meta = await sharp(source).metadata();
  const sourceWidth = meta.width ?? 0;
  if (!sourceWidth) {
    console.warn(`  ! Skipped (no width): ${source}`);
    return;
  }

  const rel = relative(process.cwd(), source);
  console.log(`> ${rel}  (${(stats.size / 1024).toFixed(0)} KB, ${sourceWidth}px wide)`);

  const tasks = [];
  for (const w of WIDTHS) {
    if (w > sourceWidth) continue;
    const webp = join(dir, `${name}-${w}.webp`);
    const avif = join(dir, `${name}-${w}.avif`);

    if (await isStale(source, webp)) {
      tasks.push(
        sharp(source)
          .resize({ width: w, withoutEnlargement: true })
          .webp({ quality: 75, effort: 4 })
          .toFile(webp)
          .then(({ size }) => console.log(`    webp ${w}px  ${(size / 1024).toFixed(0)} KB`))
      );
    }
    if (await isStale(source, avif)) {
      tasks.push(
        sharp(source)
          .resize({ width: w, withoutEnlargement: true })
          .avif({ quality: 55, effort: 4 })
          .toFile(avif)
          .then(({ size }) => console.log(`    avif ${w}px  ${(size / 1024).toFixed(0)} KB`))
      );
    }
  }
  await Promise.all(tasks);
}

async function main() {
  if (!existsSync(ASSETS_DIR)) {
    console.error(`Assets dir not found: ${ASSETS_DIR}`);
    process.exit(1);
  }
  console.log(`Generating variants in ${ASSETS_DIR}\n`);
  for await (const file of walk(ASSETS_DIR)) {
    try {
      await generateVariants(file);
    } catch (err) {
      console.error(`  ! Error on ${file}:`, err.message);
    }
  }
  console.log('\nDone.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
