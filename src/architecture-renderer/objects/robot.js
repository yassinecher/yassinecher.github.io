import { ball, box, drum } from "./kit.js";

/** The assistant: it reads, proposes, and waits for a yes. */
export default [
  box(-7, 0, 0, 7, 6, 10, "ink"),
  box(7, 0, 0, 7, 6, 10, "ink"),
  box(0, 6, 0, 26, 14, 16, "clay"),
  box(0, 9, 8.6, 12, 7, 1.6, "cream"),
  box(-16, 8, 0, 5, 11, 8, "sand"),
  box(16, 8, 0, 5, 11, 8, "sand"),
  drum(0, 20, 0, 4, 2.5, "ink"),
  box(0, 22.5, 0, 30, 18, 18, "clay"),
  box(0, 25, 9.6, 24, 13, 1.6, "ink"),
  box(-6, 30, 10.8, 4, 5, 1.2, "brass"),
  box(6, 30, 10.8, 4, 5, 1.2, "brass"),
  box(0, 40.5, 0, 2, 5, 2, "ink"),
  ball(0, 47, 0, 3, "brass"),
];
