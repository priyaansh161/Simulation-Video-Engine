// Black-screen "abstract math lane" tokens. All coordinates are in the 1920x1080 frame.
// Bottom 150 px stays empty (YouTube player bar): keep content at y < 930.
export const M = {
  bg: "#000000",
  white: "#F2F2F2",
  dim: "#9A9A9A",
  amber: "#FFC857",
  cyan: "#5EC8FF",
  coral: "#FF7A5C",
};
export const MFONT = {
  serif: 'Georgia, "Times New Roman", serif',
  mono: '"Cascadia Mono", Consolas, monospace',
};
export const SAFE_BOTTOM = 930;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
