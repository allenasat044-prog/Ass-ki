import sharp from 'sharp';
import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { writeFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { render } from './render.js';
import { STILL, sampleImage } from './image.js';
import { probe, fit } from './video.js';
import { PRESETS } from './quality.js';

const run = promisify(execFile);
const W = 8;
const H = 16;
export const FORMATS = ['txt', 'png', 'jpg', 'gif'];

// Draw each ramp character once, then stamp these masks into every frame.
async function atlas(ramp) {
  const esc = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
  const text = [...ramp]
    .map((c, i) => `<text x="${i * W + W / 2}" y="12">${esc[c] ?? c}</text>`)
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ramp.length * W}" height="${H}"><rect width="100%" height="100%" fill="#000"/><g fill="#fff" font-family="Menlo, Consolas, DejaVu Sans Mono, monospace" font-size="13" text-anchor="middle">${text}</g></svg>`;
  return sharp(Buffer.from(svg)).extractChannel(0).raw().toBuffer();
}

function paint(data, cols, rows, { mode, ramp, masks, color }) {
  const width = cols * W;
  const out = Buffer.alloc(width * rows * H * 3);
  for (let y = 0; y < rows * H; y++) {
    const row = Math.floor(y / H);
    for (let x = 0; x < width; x++) {
      const col = Math.floor(x / W);
      const py = mode === 'half' ? row * 2 + (y % H < H / 2 ? 0 : 1) : row;
      const i = (py * cols + col) * 3;
      let alpha = 1;
      if (mode !== 'half') {
        const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
        const ch = Math.round((lum / 255) * (ramp.length - 1));
        alpha = masks[(y % H) * ramp.length * W + ch * W + (x % W)] / 255;
      }
      const o = (y * width + x) * 3;
      for (let k = 0; k < 3; k++) out[o + k] = (color ? data[i + k] : 255) * alpha;
    }
  }
  return out;
}

async function videoFrames(input, width, mode, seconds) {
  const info = await probe(input);
  const { cols, rows } = fit(info.width, info.height, width);
  const fps = Math.min(info.fps, 12);
  const sub = mode === 'half' ? 2 : 1;
  const { stdout } = await run('ffmpeg', ['-v', 'error', '-nostdin', '-i', input, '-t', String(seconds),
    '-vf', `fps=${fps},scale=${cols}:${rows * sub}:flags=lanczos`, '-pix_fmt', 'rgb24', '-f', 'rawvideo', 'pipe:1'],
  { encoding: 'buffer', maxBuffer: 512 * 1024 * 1024 });
  const size = cols * rows * sub * 3;
  const frames = [];
  for (let i = 0; i + size <= stdout.length; i += size) frames.push(stdout.subarray(i, i + size));
  if (!frames.length) throw new Error('No frames found');
  return { frames, cols, rows, fps };
}

function writeGif(path, images, width, height, fps) {
  return new Promise((resolve, reject) => {
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
      '-s', `${width}x${height}`, '-r', String(fps), '-i', 'pipe:0',
      '-vf', 'split[a][b];[a]palettegen[p];[b][p]paletteuse', '-loop', '0', path],
    { stdio: ['pipe', 'ignore', 'pipe'] });
    let errors = '';
    ff.stderr.on('data', (c) => (errors += c));
    ff.stdin.on('error', () => {});
    ff.on('error', reject);
    ff.on('close', (code) => (code ? reject(new Error(errors.trim())) : resolve()));
    (async () => {
      for (const image of images()) {
        if (!ff.stdin.write(image)) await new Promise((r) => ff.stdin.once('drain', r));
      }
      ff.stdin.end();
    })().catch(reject);
  });
}

export async function exportAscii(input, out, { quality = 'medium', width = 100, color = true, seconds = 10 } = {}) {
  const format = extname(out).slice(1).toLowerCase().replace('jpeg', 'jpg');
  if (!FORMATS.includes(format)) throw new Error(`Save as ${FORMATS.join(', ')}`);
  let { mode, ramp } = PRESETS[quality];
  if (format === 'txt' && mode === 'half') ({ mode, ramp } = PRESETS.medium); // plain text has no colour
  ramp ??= ' .:-=+*#%@';
  const still = STILL.test(input);
  if (format === 'gif' && still) throw new Error('GIF export needs a video or GIF as input');

  const source = still
    ? await sampleImage(input, { width, mode })
    : await videoFrames(input, width, mode, format === 'gif' ? seconds : 1);
  const { cols, rows, fps } = source;
  const first = still ? source.data : source.frames[0];

  if (format === 'txt') return writeFile(out, render(first, cols, rows, { color: false, ramp }) + '\n');

  const options = { mode, ramp, color, masks: mode === 'half' ? null : await atlas(ramp) };
  const size = { width: cols * W, height: rows * H };
  if (format === 'gif') {
    return writeGif(out, function* () {
      for (const frame of source.frames) yield paint(frame, cols, rows, options);
    }, size.width, size.height, fps);
  }
  const image = sharp(paint(first, cols, rows, options), { raw: { ...size, channels: 3 } });
  await (format === 'png' ? image.png() : image.jpeg({ quality: 92 })).toFile(out);
}
