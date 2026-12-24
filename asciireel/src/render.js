const RAMP = ' .:-=+*#%@';

// Pure function: raw RGB pixels (one per character cell) -> printable string.
export function render(data, width, height, { color = true } = {}) {
  const lines = [];
  for (let y = 0; y < height; y++) {
    let line = '';
    let last = '';
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 3;
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const ch = RAMP[Math.round((lum / 255) * (RAMP.length - 1))];
      if (color) {
        const code = `\x1b[38;2;${r};${g};${b}m`;
        if (code !== last) line += (last = code);
      }
      line += ch;
    }
    lines.push(color ? line + '\x1b[0m' : line);
  }
  return lines.join('\n');
}
