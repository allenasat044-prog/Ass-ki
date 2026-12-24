# Handoff: asciireel v0.3.0

## Plan
1 Playback (done) | 2 Looks: half-block (done), braille, edges, dithering, themes | 3 Sharing: export, URL input, audio | 4 Launch: webcam, browser demo, React component, npm publish

## Done
Half-block mode (default with colour), ascii mode, videos loop until Ctrl+C (--once to stop after one), full terminal width, lanczos scaling.

## Used
Node 20+ ESM, sharp, ffmpeg/ffprobe, node:test.

## Interfaces
- render(rgb, cols, rows, {color, mode}); half needs rows*2 pixel rows
- imageToAscii(input, {width, color, mode})
- playVideo(input, {width, maxRows, color, mode, loop, signal})
- CLI: -w, -m half|ascii, --no-color, --once, -h

## Next
Braille, edges, dithering, --theme.
