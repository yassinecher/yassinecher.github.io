import { box, group } from "./kit.js";

/** Job offers, from the places that publish them. */
export default [
  box(3, 0, -4, 42, 5, 28, "sand"),
  box(1, 5, -3, 42, 5, 28, "cream"),
  group({ y: 10, z: -2, lean: -20 }, box(0, 0, 0, 42, 33, 3, "cream"), box(0, 25, 1.8, 36, 5, 0.8, "ink"), box(-9.5, 5, 1.8, 17, 16, 0.8, "clay"), ...[18, 13.4, 8.8, 4.6].map((y) => box(9.5, y, 1.8, 17, 2.2, 0.8, "sand"))),
];
