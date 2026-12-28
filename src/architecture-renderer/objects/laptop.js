import { box, group } from "./kit.js";

/** An application opened on a computer. */
export default [
  box(0, 0, 4, 46, 3, 28, "sand"),
  box(0, 3, 8, 38, 0.8, 12, "ink"),
  box(0, 3, 16, 12, 0.8, 5, "wood"),
  group({ y: 2, z: -9, lean: -14 }, box(0, 0, 0, 46, 32, 3, "sand"), box(0, 3, 1.8, 40, 26, 0.8, "ink"), box(-10, 20, 2.5, 14, 5, 0.6, "clay"), box(8, 7, 2.5, 5, 9, 0.6, "leaf"), box(14, 7, 2.5, 5, 15, 0.6, "brass"), box(-10, 14, 2.5, 14, 2.4, 0.6, "sand"), box(-10, 9, 2.5, 14, 2.4, 0.6, "sand")),
];
