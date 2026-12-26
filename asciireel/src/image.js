import sharp from 'sharp';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { render } from './render.js';

const run = promisify(execFile);
export const STILL = /\.(png|jpe?g|webp|avif|tiff?|svg|bmp|heic|heif)$/i;

// sharp cannot read BMP or HEIC, so convert those to PNG first.
async function load(input) {
  if (/\.bmp$/i.test(input)) {
    const { stdout } = await run('ffmpeg', ['-v', 'error', '-i', input, '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', 'pipe:1'],
      { encoding: 'buffer', maxBuffer: 256 * 1024 * 1024 });
    return stdout;
  }
  if (/\.hei[cf]$/i.test(input)) {
    if (process.platform !== 'darwin') throw new Error('HEIC is only supported on macOS');
    const dir = await mkdtemp(join(tmpdir(), 'asciireel-'));
    try {
      const out = join(dir, 'image.png');
      await run('sips', ['-s', 'format', 'png', input, '--out', out]);
      return await readFile(out);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  }
  return input;
}

export async function sampleImage(input, { width, mode = 'ascii' }) {
  const source = await load(input);
  const meta = await sharp(source).metadata();
  let { width: w, height: h } = meta;
  if (meta.orientation >= 5) [w, h] = [h, w]; // rotated phone photos
  const rows = Math.max(1, Math.round((h / w) * width * 0.5));
  const data = await sharp(source)
    .rotate()
    .resize(width, rows * (mode === 'half' ? 2 : 1), { fit: 'fill' })
    .flatten({ background: '#000' })
    .toColourspace('srgb')
    .raw()
    .toBuffer();
  return { data, cols: width, rows };
}

export async function imageToAscii(input, { width = 80, color = true, mode = 'ascii', ramp } = {}) {
  const { data, cols, rows } = await sampleImage(input, { width, mode });
  return render(data, cols, rows, { color, mode, ramp });
}
