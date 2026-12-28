import { box, profile, rod } from "./kit.js";

/** Orders and deliveries. */
const wheel = (x, z) => [rod(x, 5, z, 5, 4, "ink", "z"), rod(x, 5, z + 2.4, 2.2, 1, "sand", "z")];
export default [
  ...wheel(-14, -7), ...wheel(12, -7),
  box(0, 5, 0, 44, 3, 16, "ink"),
  box(7, 8, 0, 29, 24, 20, "cream"),
  box(7, 14, 10.4, 29, 5, 1, "clay"),
  box(-15, 8, 0, 14, 9, 19, "clay"),
  box(-13.5, 17, 0, 11, 9, 18, "clay"),
  box(-19.4, 17.5, 0, 1, 7, 14, "glass"),
  box(-14, 17.5, 9.4, 7, 6, 1, "glass"),
  ...wheel(-14, 8), ...wheel(12, 8),
];
