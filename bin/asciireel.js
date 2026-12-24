#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { imageToAscii } from '../src/image.js';

const usage = 'Usage: asciireel <image> [-w columns] [--no-color]';

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      width: { type: 'string', short: 'w' },
      'no-color': { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help || positionals.length !== 1) {
    console.log(usage);
    process.exit(values.help ? 0 : 1);
  }
  const width = Number(values.width ?? Math.min(process.stdout.columns || 80, 120));
  if (!Number.isInteger(width) || width < 1 || width > 1000) {
    throw new Error('Width must be a whole number from 1 to 1000');
  }
  console.log(await imageToAscii(positionals[0], { width, color: !values['no-color'] }));
} catch (err) {
  console.error(`asciireel: ${err.message}\n${usage}`);
  process.exit(1);
}
