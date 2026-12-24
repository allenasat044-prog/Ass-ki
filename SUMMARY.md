# Handoff: asciireel

## Done (Stage 1)
CLI that renders a still image as coloured ASCII. Options -w, --no-color, -h.

## Used
Node 20+ (ES modules), sharp (decode/resize), node:util parseArgs, node:test.

## Files and interfaces
- bin/asciireel.js: argument parsing
- src/image.js: imageToAscii(input, {width, color}) -> Promise<string>
- src/render.js: render(rgbBuffer, width, height, {color}) -> string
- test/render.test.js, package.json (v0.1.0), README.md, .gitignore

## Decisions
ANSI truecolour; ramp " .:-=+*#%@"; row count = aspect * width * 0.5; render() is pure so video frames can reuse it. No LICENSE file yet. Not published to npm.

## Next (Stage 2)
GIF and video playback in the terminal. Needs ffmpeg installed. Decode raw rgb24 frames, pass each to render(), redraw with cursor-home, keep source FPS, restore cursor on Ctrl+C.
