import test from 'node:test';
import assert from 'node:assert/strict';
import { ffmpegHint } from '../src/platform.js';

test('gives an install command for each system', () => {
  assert.match(ffmpegHint('darwin'), /brew/);
  assert.match(ffmpegHint('win32'), /winget/);
  assert.match(ffmpegHint('linux'), /apt/);
});
