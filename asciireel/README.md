# asciireel

Turn images, GIFs and videos into coloured ASCII art in your terminal.

```
npm install
npm run dev -- photo.jpg -w 100
```

Video and GIF playback needs ffmpeg. Press Ctrl+C to stop.

Options: `-w <columns>`, `--no-color`, `--once` (videos loop by default), `-q low|medium|high` (without it, a menu appears). Needs Node 20+ and a truecolour terminal for colour.

Roadmap: richer render modes, export, webcam, browser demo.
