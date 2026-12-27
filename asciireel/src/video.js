import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { setTimeout as sleep } from 'node:timers/promises';
import { render } from './render.js';
import { startAudio } from './audio.js';

const run = promisify(execFile);

export async function probe(input) {
  const { stdout } = await run('ffprobe', [
    '-v', 'error', '-select_streams', 'v:0',
    '-show_streams', '-of', 'json', input,
  ]);
  const s = JSON.parse(stdout).streams[0];
  if (!s) throw new Error('No video stream found');
  let { width, height } = s;
  const rotation = s.side_data_list?.find((d) => d.rotation !== undefined)?.rotation ?? 0;
  if (Math.abs(rotation) % 180 === 90) [width, height] = [height, width];
  const [n, d] = s.avg_frame_rate.split('/').map(Number);
  const fps = n > 0 && d > 0 ? Math.min(n / d, 30) : 15;
  return { width, height, fps };
}

// Largest grid that keeps the aspect ratio within maxCols x maxRows.
export function fit(width, height, maxCols, maxRows = Infinity) {
  const ratio = (height / width) * 0.5;
  let cols = maxCols;
  if (cols * ratio > maxRows) cols = Math.max(1, Math.floor(maxRows / ratio));
  return { cols, rows: Math.max(1, Math.round(cols * ratio)) };
}

async function playOnce(input, { cols, rows, fps, color, mode, ramp, audio, onNoAudio, signal }) {
  const ff = spawn('ffmpeg', [
    '-v', 'error', '-nostdin', '-i', input,
    '-vf', `fps=${fps},scale=${cols}:${rows * (mode === 'half' ? 2 : 1)}:flags=lanczos`,
    '-pix_fmt', 'rgb24', '-f', 'rawvideo', 'pipe:1',
  ], { stdio: ['ignore', 'pipe', 'pipe'] });
  let errors = '';
  ff.stderr.on('data', (c) => (errors += c));
  const closed = new Promise((resolve, reject) => {
    ff.on('error', reject);
    ff.on('close', resolve);
  });
  const stop = () => ff.kill('SIGKILL');
  signal?.addEventListener('abort', stop);

  const size = cols * rows * (mode === 'half' ? 2 : 1) * 3;
  let pending = Buffer.alloc(0);
  let index = 0;
  let start;
  let stopAudio;
  try {
    for await (const chunk of ff.stdout) {
      pending = Buffer.concat([pending, chunk]);
      while (pending.length >= size && !signal?.aborted) {
        const frame = pending.subarray(0, size);
        pending = pending.subarray(size);
        if (start === undefined) {
          if (audio) stopAudio = startAudio(input, onNoAudio);
          start = performance.now();
        }
        const wait = start + (index++ * 1000) / fps - performance.now();
        if (wait < -1000 / fps) continue; // running late: skip this frame
        if (wait > 0) await sleep(wait);
        process.stdout.write('\x1b[H' + render(frame, cols, rows, { color, mode, ramp }));
      }
      if (signal?.aborted) break;
    }
    const code = await closed;
    if (code && !signal?.aborted) throw new Error(errors.trim() || 'ffmpeg failed');
  } finally {
    stopAudio?.();
    stop();
    signal?.removeEventListener('abort', stop);
  }
}

export async function playVideo(input, { width, maxRows, size, color = true, mode = 'ascii', ramp, loop = true, audio = false, signal } = {}) {
  const info = await probe(input);
  let noAudio = false;
  const onNoAudio = () => (noAudio = true);
  process.stdout.write('\x1b[?25l\x1b[2J');
  let resized;
  const onResize = () => resized.abort();
  if (size) process.stdout.on('resize', onResize);
  try {
    do {
      resized = new AbortController();
      const now = size?.() ?? { width, maxRows };
      const grid = fit(info.width, info.height, now.width, now.maxRows);
      process.stdout.write('\x1b[0m\x1b[2J');
      const either = signal ? AbortSignal.any([signal, resized.signal]) : resized.signal;
      await playOnce(input, { ...grid, fps: info.fps, color, mode, ramp, audio, onNoAudio, signal: either });
    } while ((loop || resized.signal.aborted) && !signal?.aborted);
  } finally {
    process.stdout.off('resize', onResize);
    process.stdout.write('\x1b[0m\x1b[?25h\n');
    if (noAudio) console.error('No sound: ffplay was not found.');
  }
}
