const RAMP = ' .:-=+*#%@';

// Two pixels per cell: the foreground paints the top half, the background the bottom.
function renderHalf(data, width, rows) {
  const lines = [];
  for (let y = 0; y < rows; y++) {
    let line = '';
    let lastTop = '';
    let lastBottom = '';
    for (let x = 0; x < width; x++) {
      const t = (y * 2 * width + x) * 3;
      const b = t + width * 3;
      const top = `\x1b[38;2;${data[t]};${data[t + 1]};${data[t + 2]}m`;
      const bottom = `\x1b[48;2;${data[b]};${data[b + 1]};${data[b + 2]}m`;
      if (top !== lastTop) line += (lastTop = top);
      if (bottom !== lastBottom) line += (lastBottom = bottom);
      line += '\u2580';
    }
    lines.push(line + '\x1b[0m');
  }
  return lines.join('\n');
}

// Pure function: raw RGB pixels -> printable string.
// 'ascii' needs one pixel per cell, 'half' needs two (stacked).
export function render(data, width, height, { color = true, mode = 'ascii', ramp = RAMP } = {}) {
  if (mode === 'half') return renderHalf(data, width, height);
  const lines = [];
  for (let y = 0; y < height; y++) {
    let line = '';
    let last = '';
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 3;
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const ch = ramp[Math.round((lum / 255) * (ramp.length - 1))];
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
