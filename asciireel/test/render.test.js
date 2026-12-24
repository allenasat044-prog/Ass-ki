import test from 'node:test';
import assert from 'node:assert/strict';
import { render } from '../src/render.js';

test('maps black and white to the ends of the ramp', () => {
  assert.equal(render(Buffer.from([0, 0, 0, 255, 255, 255]), 2, 1, { color: false }), ' @');
});

test('adds truecolour codes and resets each line', () => {
  const out = render(Buffer.from([255, 0, 0]), 1, 1);
  assert.ok(out.startsWith('\x1b[38;2;255;0;0m'));
  assert.ok(out.endsWith('\x1b[0m'));
});

test('half mode draws two stacked pixels in one cell', () => {
  const out = render(Buffer.from([255, 0, 0, 0, 0, 255]), 1, 1, { mode: 'half' });
  assert.equal(out, '\x1b[38;2;255;0;0m\x1b[48;2;0;0;255m\u2580\x1b[0m');
});
