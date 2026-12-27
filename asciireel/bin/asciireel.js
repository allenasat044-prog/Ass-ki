#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { existsSync } from 'node:fs';
import { parse } from 'node:path';
import { STILL, imageToAscii } from '../src/image.js';
import { PRESETS } from '../src/quality.js';
import { select } from '../src/menu.js';
import { playVideo } from '../src/video.js';
import { ffmpegHint } from '../src/platform.js';
import { exportAscii } from '../src/export.js';

const usage = `Usage: asciireel <file> [-q low|medium|high] [-o out.txt|png|jpg|gif]
       [-w columns] [--seconds 10]
       [--movie] [--audio]
       [-r normal|high|ultra] [--no-color] [--once]`;

const RESOLUTIONS = { normal: 100, high: 200, ultra: 300 }; // columns in saved files

function freeName(input, ext) {
  const base = `${parse(input).name}-ascii`;
  let path = `${base}.${ext}`;
  for (let n = 2; existsSync(path); n++) path = `${base}-${n}.${ext}`;
  return path;
}

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      width: { type: 'string', short: 'w' },
      quality: { type: 'string', short: 'q' },
      output: { type: 'string', short: 'o' },
      seconds: { type: 'string' },
      resolution: { type: 'string', short: 'r' },
      'no-color': { type: 'boolean' },
      once: { type: 'boolean' },
      movie: { type: 'boolean' },
      audio: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help || positionals.length !== 1) {
    console.log(usage);
    process.exit(values.help ? 0 : 1);
  }
  const input = positionals[0];
  if (!existsSync(input)) throw new Error(`File not found: ${input}`);
  const still = STILL.test(input);
  const color = !values['no-color'];
  const interactive = process.stdin.isTTY && process.stdout.isTTY;
  const names = Object.keys(PRESETS).filter((n) => color || PRESETS[n].mode !== 'half');

  let { quality, output, movie = false, audio = false } = values;
  const isVideo = !still && !/\.gif$/i.test(input);
  if ((movie || audio) && !isVideo) throw new Error('Movie mode and audio need a video file');
  if ((movie || audio) && output) throw new Error('Movie mode has no saving. Remove -o.');
  const asked = !quality && interactive;
  if (asked) {
    quality = await select('Choose quality', names.map((n) => ({ value: n, label: PRESETS[n].label })), 1);
    if (!quality) process.exit(0);
  }
  quality ??= 'medium';
  if (!names.includes(quality)) throw new Error(`Quality must be ${names.join(', ')}`);

  if (asked && !output && !movie && !audio) {
    const choice = await select('What do you want to do?', [
      { value: 'show', label: still ? 'Show in terminal' : 'Play in terminal' },
      ...(isVideo ? [{ value: 'movie', label: 'Movie mode' }] : []),
      { value: 'txt', label: 'Save as text (.txt)' },
      { value: 'png', label: 'Save as PNG' },
      { value: 'jpg', label: 'Save as JPG' },
      ...(still ? [] : [{ value: 'gif', label: 'Save as animated GIF' }]),
    ]);
    if (!choice) process.exit(0);
    if (choice === 'movie') movie = true;
    else if (choice !== 'show') output = freeName(input, choice);
  }

  if (movie && !values.audio && interactive) {
    const sound = await select('Movie mode sound', [
      { value: 'on', label: 'Audio on' },
      { value: 'off', label: 'Audio off' },
    ]);
    if (!sound) process.exit(0);
    audio = sound === 'on';
  }

  const { mode, ramp, maxWidth } = PRESETS[quality];
  let { resolution } = values;
  if (resolution && !output) throw new Error('Resolution is for saved files. On screen, shrink the font for more detail.');
  if (asked && output && !resolution && !values.width) {
    resolution = await select('Resolution', Object.entries(RESOLUTIONS).map(([value, n]) => ({ value, label: `${value} (${n} characters wide)` })), 1);
    if (!resolution) process.exit(0);
  }
  if (resolution && !Object.hasOwn(RESOLUTIONS, resolution)) throw new Error('Resolution must be normal, high or ultra');
  const fallback = output ? (RESOLUTIONS[resolution] ?? maxWidth ?? 100) : Math.min(process.stdout.columns || 80, maxWidth ?? Infinity);
  const width = Number(values.width ?? fallback);
  if (!Number.isInteger(width) || width < 1 || width > 1000) {
    throw new Error('Width must be a whole number from 1 to 1000');
  }
  const seconds = Number(values.seconds ?? 10);
  if (!(seconds > 0 && seconds <= 60)) throw new Error('Seconds must be from 0 to 60');

  if (output) {
    await exportAscii(input, output, { quality, width, color, seconds });
    console.log(`Saved ${output}`);
  } else if (still) {
    console.log(await imageToAscii(input, { width, color, mode, ramp }));
  } else {
    const controller = new AbortController();
    process.once('SIGINT', () => controller.abort());
    const maxRows = process.stdout.rows ? process.stdout.rows - 1 : undefined;
    // Without -w, the picture follows the window size, including font zoom.
    const size = values.width ? undefined : () => ({
      width: Math.min(process.stdout.columns || 80, maxWidth ?? Infinity),
      maxRows: process.stdout.rows ? process.stdout.rows - 1 : undefined,
    });
    await playVideo(input, { size, width, maxRows, color, mode, ramp, loop: !values.once, audio, signal: controller.signal });
  }
} catch (err) {
  const message = err.code === 'ENOENT' ? `ffmpeg not found. Install it with: ${ffmpegHint()}` : err.message;
  console.error(`asciireel: ${message}\n${usage}`);
  process.exit(1);
}
