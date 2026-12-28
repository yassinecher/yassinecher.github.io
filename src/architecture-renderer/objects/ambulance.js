import { box, panel, rod } from "./kit.js";

/** An emergency: every second counts. */
const wheel = (x, z) => [rod(x, 5.4, z, 5.4, 4, "ink", "z"), rod(x, 5.4, z + 2.4, 2.4, 1, "sand", "z")];
export default [
  ...wheel(-13, -8),
  ...wheel(13, -8),
  panel(0, 5, 0, [[-24, 0], [23, 0], [23, 28], [-10, 28], [-17, 14], [-24, 11]], 20, "cream"),
  box(3, 11, 10.4, 40, 4, 1, "clay"),
  panel(0, 5, 10.4, [[-15, 13], [-7, 13], [-7, 24], [-9.6, 24]], 1, "glass"),
  box(8, 18, 10.6, 4, 12, 1.2, "brick"),
  box(8, 22, 10.6, 12, 4, 1.2, "brick"),
  ...[-6, 6].map((z) => box(-24.2, 9, z, 1, 3.4, 4.4, "brass")),
  ...wheel(-13, 9),
  ...wheel(13, 9),
  box(-4, 33, 0, 9, 4.4, 14, "brick"),
];
