# Handoff: asciireel v0.8.0

## Plan
1 Playback (done) | 2 Looks: half-block (done), braille, edges, dithering, themes | 3 Sharing: export, URL input, audio | 4 Launch: webcam, browser demo, React component, npm publish

## Done
Quality menu (low = chunky ASCII, medium = 70-char ramp, default; high = half-block) and -q flag, replacing -m. Videos loop until Ctrl+C (--once). src/quality.js holds PRESETS, src/menu.js has select().

## Used
Node 20+ ESM, sharp, ffmpeg/ffprobe, node:test.

## Interfaces
- render(rgb, cols, rows, {color, mode}); half needs rows*2 pixel rows
- imageToAscii(input, {width, color, mode})
- playVideo(input, {width, maxRows, color, mode, loop, signal})
- CLI: -w, -q low|medium|high, --no-color, --once, -h
- render, imageToAscii, playVideo also accept ramp

## Next
Braille, edges, dithering, --theme.

## Added in v0.8.0
src/export.js exportAscii(input, out, {quality,width,color,seconds}); -o and --seconds flags; save menu; STILL and sampleImage() in image.js (BMP via ffmpeg, HEIC via sips). GIF export capped at 12 fps.

## Next
License, README demo GIF, npm publish; then webcam, braille, edges, themes.

## Added in v0.8.0
Movie mode (menu or --movie, --audio): play only, no saving. src/audio.js startAudio() via ffplay; playVideo() takes audio. Sync is approximate (audio starts with first frame).

## Added in v0.8.0
-r normal|high|ultra (100/200/300 columns) and menu for saves; playback restarts at the new size on terminal resize (playVideo size() option).

## Added in v0.8.0
src/platform.js ffmpegHint(); per-OS README install steps; ci/asciireel-test.yml (copy to repo root .github/workflows). HEIC is macOS only. Windows and macOS untested until CI and manual checks run.
