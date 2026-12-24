#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { imageToAscii } from '../src/image.js';
import { PRESETS } from '../src/quality.js';
import { select } from '../src/menu.js';
import { playVideo } from '../src/video.js';

const usage = 'Usage: asciireel <image|video|gif> [-w columns] [--no-color] [--once] [-q low|medium|high]';

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      width: { type: 'string', short: 'w' },
      'no-color': { type: 'boolean' },
      once: { type: 'boolean' },
      quality: { type: 'string', short: 'q' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help || positionals.length !== 1) {
    console.log(usage);
    process.exit(values.help ? 0 : 1);
  }
  const input = positionals[0];
  const color = !values['no-color'];
  const names = Object.keys(PRESETS).filter((n) => color || PRESETS[n].mode !== 'half');
  let quality = values.quality;
  if (!quality && process.stdin.isTTY && process.stdout.isTTY) {
    const options = names.map((n) => ({ value: n, label: PRESETS[n].label }));
    quality = await select('Choose quality', options, 1);
    if (!quality) process.exit(0);
  }
  quality ??= 'medium';
  if (!names.includes(quality)) throw new Error(`Quality must be ${names.join(', ')}`);
  const { mode, ramp, maxWidth = Infinity } = PRESETS[quality];
  const width = Number(values.width ?? Math.min(process.stdout.columns || 80, maxWidth));
  if (!Number.isInteger(width) || width < 1 || width > 1000) {
    throw new Error('Width must be a whole number from 1 to 1000');
  }
  if (/\.(png|jpe?g|webp)$/i.test(input)) {
    console.log(await imageToAscii(input, { width, color, mode, ramp }));
  } else {
    const controller = new AbortController();
    process.once('SIGINT', () => controller.abort());
    const maxRows = process.stdout.rows ? process.stdout.rows - 1 : undefined;
    await playVideo(input, { width, maxRows, color, mode, ramp, loop: !values.once, signal: controller.signal });
  }
} catch (err) {
  console.error(`asciireel: ${err.code === 'ENOENT' ? 'ffmpeg not found. Install it with: brew install ffmpeg' : err.message}\n${usage}`);
  process.exit(1);
}
