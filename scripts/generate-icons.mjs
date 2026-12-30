// Renders the app icon SVG into the PNG sizes iOS and the PWA manifest need.
import sharp from 'sharp';
import { copyFile } from 'node:fs/promises';

const dir = 'public/icons';
const src = `${dir}/icon.svg`;

const outputs = [
  { file: 'apple-touch-icon.png', size: 180 },
  { file: 'icon-192.png', size: 192 },
  { file: 'icon-512.png', size: 512 },
  { file: 'icon-maskable-512.png', size: 512 },
];

for (const { file, size } of outputs) {
  await sharp(src, { density: 384 }).resize(size, size).png().toFile(`${dir}/${file}`);
  console.log(`✓ ${file}`);
}
await copyFile(src, `${dir}/favicon.svg`);
console.log('✓ favicon.svg');
