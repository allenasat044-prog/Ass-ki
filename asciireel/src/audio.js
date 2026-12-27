import { spawn } from 'node:child_process';

// Plays only the sound of a file. Returns a function that stops it.
export function startAudio(input, onMissing) {
  const player = spawn('ffplay', ['-nodisp', '-autoexit', '-vn', '-loglevel', 'quiet', input], { stdio: 'ignore' });
  player.on('error', () => onMissing?.());
  return () => player.kill('SIGKILL');
}
