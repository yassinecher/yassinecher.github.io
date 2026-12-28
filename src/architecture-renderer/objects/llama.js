import { box, group } from "./kit.js";

/** Ollama, which runs a language model on one's own machine. */
export default [
  ...[[-10, -5], [-10, 5], [10, -5], [10, 5]].map(([x, z]) => box(x, 0, z, 5, 13, 5, "cream")),
  box(0, 12, 0, 28, 14, 16, "cream"),
  box(2, 26, 0, 18, 3, 17, "brick"),
  box(2, 20, 8.6, 18, 6, 1.4, "brick"),
  box(16, 20, 0, 5, 6, 5, "cream"),
  box(-14, 22, 0, 9, 20, 10, "cream"),
  box(-17, 34, 0, 13, 9, 11, "cream"),
  box(-24, 34, 0, 3, 5, 7, "sand"),
  box(-14, 43, -3, 3, 7, 2.6, "sand"),
  box(-14, 43, 3, 3, 7, 2.6, "sand"),
  box(-18, 38.5, 5.8, 2.4, 2.4, 0.8, "ink"),
];
