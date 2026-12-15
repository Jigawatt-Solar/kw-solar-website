#!/usr/bin/env node
// Resize and compress uploaded images in place.
// Usage: node scripts/optimize-images.mjs <file> [file...]
//
// Run by .github/workflows/optimize-images.yml on draft (content/*) branches,
// so editors can upload photos straight off a phone or camera.
// Files keep their name and format, so content that points at them stays valid.
// A file is only rewritten if the result is smaller.

import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const MAX_DIMENSION = 2000; // px, longest edge
const QUALITY = 80;

const encoders = {
  jpeg: (img) => img.jpeg({ quality: QUALITY, mozjpeg: true }),
  png: (img) => img.png({ compressionLevel: 9, palette: true, quality: QUALITY }),
  webp: (img) => img.webp({ quality: QUALITY }),
  avif: (img) => img.avif({ quality: QUALITY - 20 }),
};

let changed = 0;

for (const file of process.argv.slice(2)) {
  if (!/\.(jpe?g|png|webp|avif)$/i.test(file)) {
    console.log(`skip  ${file} (not a raster image)`);
    continue;
  }
  try {
    const input = await readFile(file);
    const { format } = await sharp(input).metadata();
    const encode = encoders[format];
    if (!encode) {
      console.log(`skip  ${file} (${format ?? 'unknown'} format)`);
      continue;
    }

    const output = await encode(
      sharp(input)
        .rotate() // apply EXIF orientation before metadata is stripped
        .resize({ width: MAX_DIMENSION, height: MAX_DIMENSION, fit: 'inside', withoutEnlargement: true }),
    ).toBuffer();

    if (output.length < input.length) {
      await writeFile(file, output);
      changed++;
      console.log(`done  ${file} ${kb(input.length)} -> ${kb(output.length)}`);
    } else {
      console.log(`keep  ${file} (already optimized)`);
    }
  } catch (err) {
    console.error(`error ${file}: ${err.message}`);
    process.exitCode = 1;
  }
}

console.log(`${changed} image(s) optimized`);

function kb(bytes) {
  return `${Math.round(bytes / 1024)} KB`;
}
