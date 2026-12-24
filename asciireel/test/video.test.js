import test from 'node:test';
import assert from 'node:assert/strict';
import { fit } from '../src/video.js';

test('keeps aspect ratio and respects terminal height', () => {
  assert.deepEqual(fit(200, 100, 80), { cols: 80, rows: 20 });
  assert.deepEqual(fit(100, 200, 80, 20), { cols: 20, rows: 20 });
});
