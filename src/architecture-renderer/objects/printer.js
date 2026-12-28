import { box, group, rod } from "./kit.js";

/** Prepares each page before it is sent. */
export default [
  box(0, 0, 0, 44, 17, 28, "sand"),
  box(0, 17, 0, 40, 5, 25, "wood"),
  group({ y: 19, z: -8, lean: -16 }, box(0, 0, 0, 28, 24, 1.6, "cream")),
  box(0, 6, 13.6, 34, 4, 1.4, "ink"),
  group({ y: 6.4, z: 14, lean: 14 }, box(0, 0, 7, 28, 1.2, 16, "cream"), ...[3, 7, 11].map((z) => box(0, 1.2, z, 20, 0.5, 1.8, "clay"))),
  rod(16, 14, 14.2, 1.6, 1.2, "leaf", "z"),
];
