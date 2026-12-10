// Brand tokens from brand/STYLE_GUIDE.md. Change colours here, never inline.
export const C = {
  bgLight: "#1683C3",
  bgMid: "#0D4A8C",
  bgDark: "#0B2F68",
  ink: "#071A3A",
  cyan: "#7FE9FF",
  cyanCore: "#BFF6FF",
  pink: "#F3A4D8",
  pinkLight: "#F7C6EC",
  lavender: "#E6A7FF",
  peach: "#FFD9B0",
  text: "#F4FBFF",
  textDim: "#D6ECFF",
  danger: "#FF5A6E",
  outline: "#0B1F45",
};

export const FONT = {
  title: '"Segoe UI Black", "Segoe UI", system-ui, sans-serif',
  body: '"Segoe UI", system-ui, sans-serif',
  mono: '"Cascadia Mono", Consolas, monospace',
};

export const glow = (color: string, strength = 1) =>
  `0 0 ${8 * strength}px ${color}, 0 0 ${24 * strength}px ${color}88`;

export const FPS = 30;
