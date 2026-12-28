import { box, group, panel, rounded } from "./kit.js";

/** A form being filled: applications. */
const line = (y, w, paint = "sand") => box(-10 + w / 2, y, 2.6, w, 2.4, 0.8, paint);
export default [
  group(
    { lean: -14, z: 6 },
    panel(0, 0, 0, rounded(34, 44, 3), 3, "wood"),
    box(0, 3, 2, 27, 35, 1, "cream"),
    line(30, 15, "ink"),
    line(24, 20),
    line(19, 17),
    line(14, 20),
    box(-8, 6, 2.8, 5, 5, 1, "leaf"),
    box(4, 7, 2.6, 13, 2.4, 0.8, "sand"),
    panel(0, 38, 2.5, rounded(14, 7, 2), 4, "brass"),
  ),
  box(0, 0, -7, 20, 3, 14, "wood"),
];
