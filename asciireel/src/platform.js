const COMMANDS = {
  darwin: 'brew install ffmpeg',
  win32: 'winget install ffmpeg  (then open a new terminal)',
  linux: 'sudo apt install ffmpeg  (or use your package manager)',
};

export const ffmpegHint = (platform = process.platform) => COMMANDS[platform] ?? 'install ffmpeg';
