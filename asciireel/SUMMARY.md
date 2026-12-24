# Handoff: asciireel v0.2.0

## Plan
1 Playback (done) | 2 Looks: half-block, braille, edges, dithering, themes | 3 Sharing: GIF/MP4/PNG/HTML export, URL input, audio | 4 Launch: webcam, browser demo, React component, npm publish
(The earlier image-only build, tag stage-1, is the base.)

## Done
Image to ANSI art; video/GIF playback with --loop, height fit, frame skipping, Ctrl+C cleanup.

## Used
Node 20+ ESM, sharp (stills), ffmpeg/ffprobe (video), node:test.

## Interfaces
- src/render.js: render(rgb, cols, rows, {color}) -> string (1 pixel per cell)
- src/image.js: imageToAscii(input, {width, color})
- src/video.js: probe(input), fit(w, h, maxCols, maxRows) -> {cols, rows}, playVideo(input, {width, maxRows, color, loop, signal})
- bin/asciireel.js: flags -w, --no-color, --loop, -h; png/jpg/webp = still, else ffmpeg
FPS capped at 30. No audio. No LICENSE yet.

## Needed for Stage 2
Modes change pixels per cell (half-block 1x2, braille 2x4), so sampling size in image.js and video.js must depend on the mode. Add --mode and --theme.
