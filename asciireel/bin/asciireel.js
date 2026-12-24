#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { imageToAscii } from '../src/image.js';
import { playVideo } from '../src/video.js';

const usage = 'Usage: asciireel <image|video|gif> [-w columns] [--no-color] [--once] [-m half|ascii]';

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      width: { type: 'string', short: 'w' },
      'no-color': { type: 'boolean' },
      once: { type: 'boolean' },
      mode: { type: 'string', short: 'm' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help || positionals.length !== 1) {
    console.log(usage);
    process.exit(values.help ? 0 : 1);
  }
  const width = Number(values.width ?? (process.stdout.columns || 80));
  if (!Number.isInteger(width) || width < 1 || width > 1000) {
    throw new Error('Width must be a whole number from 1 to 1000');
  }
  const input = positionals[0];
  const color = !values['no-color'];
  const mode = values.mode ?? (color ? 'half' : 'ascii');
  if (!['half', 'ascii'].includes(mode)) throw new Error('Mode must be half or ascii');
  if (mode === 'half' && !color) throw new Error('Half mode needs colour');
  if (/\.(png|jpe?g|webp)$/i.test(input)) {
    console.log(await imageToAscii(input, { width, color, mode }));
  } else {
    const controller = new AbortController();
    process.once('SIGINT', () => controller.abort());
    const maxRows = process.stdout.rows ? process.stdout.rows - 1 : undefined;
    await playVideo(input, { width, maxRows, color, mode, loop: !values.once, signal: controller.signal });
  }
} catch (err) {
  console.error(`asciireel: ${err.code === 'ENOENT' ? 'ffmpeg not found. Install it with: brew install ffmpeg' : err.message}\n${usage}`);
  process.exit(1);
}
