import { emitKeypressEvents } from 'node:readline';

// Arrow-key menu. Resolves with the chosen value, or null if cancelled.
export function select(title, options, initial = 0) {
  const { stdin, stdout } = process;
  let index = initial;
  const draw = () => {
    for (const [i, o] of options.entries()) {
      stdout.write(`\x1b[2K${i === index ? '\x1b[36m> ' : '  '}${o.label}\x1b[0m\n`);
    }
  };
  return new Promise((resolve) => {
    emitKeypressEvents(stdin);
    stdin.setRawMode(true);
    stdin.resume();
    stdout.write(`${title} (arrows or 1-${options.length}, then Enter)\n`);
    draw();
    const onKey = (str, key = {}) => {
      const n = Number(str);
      if (key.name === 'up') index = (index + options.length - 1) % options.length;
      else if (key.name === 'down') index = (index + 1) % options.length;
      else if (n >= 1 && n <= options.length) index = n - 1;
      else if (key.name === 'return') return done(options[index].value);
      else if (key.name === 'escape' || (key.ctrl && key.name === 'c')) return done(null);
      else return;
      stdout.write(`\x1b[${options.length}A`);
      draw();
    };
    const done = (value) => {
      stdin.off('keypress', onKey);
      stdin.setRawMode(false); // so Ctrl+C stops playback again
      stdin.pause();
      resolve(value);
    };
    stdin.on('keypress', onKey);
  });
}
