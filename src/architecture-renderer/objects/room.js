import { box, circle, group, slab } from "./kit.js";

/** The room: a desk, a lamp, a window, and somebody at work. */
export default [
  group(
    { size: 0.82 },
    box(0, 0, 0, 48, 3, 42, "wood"),
    box(0, 3, -19.4, 48, 42, 3.4, "clay"),
    box(22.4, 3, 1.6, 3.4, 42, 38.6, "brick"),
    box(-10, 21, -17.4, 17, 15, 1, "ink"),
    box(-10, 22.4, -17, 14.4, 12.2, 1.2, "brass"),
    slab(-4, 3, 6, circle(13, 18), 0.7, "rose"),
    box(19, 26, 3, 3.6, 1.8, 18, "wood"),
    ...[-3, 2, 7].map((z, i) => box(19, 27.8, z, 3, 7 - i, 3.6, ["cream", "leaf", "brass"][i])),
    ...[-4, 17].map((x) => box(x, 3, -9, 2.4, 12, 11, "ink")),
    box(6.6, 15, -9, 26, 2.4, 14, "sand"),
    box(8, 17.4, -12, 5, 3, 3, "ink"),
    box(8, 19.4, -12, 16, 11, 2.4, "ink"),
    box(8, 21, -10.4, 13, 8, 0.8, "glass"),
    box(3, 3, 5, 3, 9, 3, "ink"),
    box(3, 12, 5, 12, 3, 11, "plum"),
    box(3, 15, 9.6, 12, 14, 2.6, "plum"),
  ),
];
