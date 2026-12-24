const DETAILED = ' .\'`^",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$';

export const PRESETS = {
  low: { label: 'Low     strong ASCII look, chunky', mode: 'ascii', maxWidth: 80 },
  medium: { label: 'Medium  detailed ASCII, full width', mode: 'ascii', ramp: DETAILED },
  high: { label: 'High    sharpest, almost no ASCII look', mode: 'half' },
};
