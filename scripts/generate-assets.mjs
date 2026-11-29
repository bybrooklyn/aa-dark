import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const generatedDir = path.join(projectRoot, "generated-assets");
const iconSource = await readFile(path.join(projectRoot, "assets", "icon.svg"));
const smallIconSource = await readFile(path.join(projectRoot, "assets", "icon-small.svg"));
const promoSource = await readFile(path.join(projectRoot, "assets", "promo-tile.svg"));

await mkdir(path.join(generatedDir, "icons"), { recursive: true });
await mkdir(path.join(projectRoot, "store-assets"), { recursive: true });

// The toolbar sizes come from artwork drawn on a 16px grid. Rasterizing at exactly
// the target size keeps its bars on whole pixels; resampling would blur them.
for (const size of [16, 32]) {
  await sharp(smallIconSource, { density: 72 * (size / 16) })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(path.join(generatedDir, "icons", `icon-${size}.png`));
}

for (const size of [48, 128]) {
  await sharp(iconSource, { density: 384 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(path.join(generatedDir, "icons", `icon-${size}.png`));
}

await sharp(iconSource, { density: 384 })
  .resize(128, 128)
  .png({ compressionLevel: 9 })
  .toFile(path.join(projectRoot, "store-assets", "icon-128.png"));

// The store accepts promotional images only as 24-bit PNG, so drop the alpha channel.
await sharp(promoSource, { density: 192 })
  .resize(440, 280)
  .flatten({ background: "#100D12" })
  .png({ compressionLevel: 9 })
  .toFile(path.join(projectRoot, "store-assets", "promo-tile-440x280.png"));

console.log("Generated upload icon, extension icons, and store promotional tile.");
