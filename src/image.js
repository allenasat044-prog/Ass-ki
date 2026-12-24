import sharp from 'sharp';
import { render } from './render.js';

export async function imageToAscii(input, { width = 80, color = true } = {}) {
  const meta = await sharp(input).metadata();
  let { width: w, height: h } = meta;
  if (meta.orientation >= 5) [w, h] = [h, w]; // rotated phone photos
  // Terminal characters are about twice as tall as they are wide.
  const rows = Math.max(1, Math.round((h / w) * width * 0.5));
  const data = await sharp(input)
    .rotate()
    .resize(width, rows, { fit: 'fill' })
    .flatten({ background: '#000' })
    .toColourspace('srgb')
    .raw()
    .toBuffer();
  return render(data, width, rows, { color });
}
