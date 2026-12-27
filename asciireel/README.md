# asciireel

Turn images, GIFs and videos into coloured ASCII art in your terminal.

```
npm install
npm run dev -- photo.jpg -w 100
```

Video and GIF playback needs ffmpeg. Press Ctrl+C to stop.

Options: `-w <columns>`, `--no-color`, `--once` (videos loop by default), `-q low|medium|high` (without it, a menu appears). Needs Node 20+ and a truecolour terminal for colour.

Roadmap: richer render modes, export, webcam, browser demo.

## Install

Needs Node 20+. Video, GIF and sound also need ffmpeg:

- macOS: `brew install ffmpeg`
- Windows: `winget install ffmpeg`
- Linux: `sudo apt install ffmpeg`

Then run `npx asciireel clip.mp4` (after the package is published). On Windows use Windows Terminal. HEIC images work on macOS only.

## Movie mode

Pick it from the menu, or run `asciireel clip.mp4 --movie --audio` (leave out `--audio` for silence). Sound uses `ffplay`, part of ffmpeg.

## Resolution

Saved files: `-r normal|high|ultra` (100, 200 or 300 characters wide). On screen, zoom out with Cmd - for more detail.

## Saving

`asciireel photo.jpg -o art.png` or `asciireel clip.mp4 -o art.gif` (first 10 s, change with `--seconds`). Formats: txt, png, jpg, gif.

Inputs: PNG, JPG, WebP, AVIF, TIFF, SVG, BMP, HEIC (macOS), and GIF or video.
