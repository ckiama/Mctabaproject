const sharp = require('sharp');
const path = require('path');

async function optimizeImage(inputPath, outputDir, options = {}) {
  const { width = 800, quality = 80, format = 'webp' } = options;

  const filename = `optimized-${Date.now()}.${format}`;
  const outputPath = path.join(outputDir, filename);

  await sharp(inputPath)
    .resize(width, null, { withoutEnlargement: true })
    .toFormat(format, { quality })
    .toFile(outputPath);

  return { filename, outputPath };
}

module.exports = optimizeImage;

