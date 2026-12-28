import { box, rod } from "./kit.js";

/** Messages waiting their turn: a queue between services. */
const parcel = (x, w, h, paint) => [box(x, 17, 0, w, h, 13, paint), box(x, 17 + h, 0, 3, 0.8, 13, "cream"), box(x, 17, 6.8, 3, h, 0.8, "cream")];
export default [
  ...[-17, 17].flatMap((x) => [box(x, 0, -7, 4, 9, 4, "ink"), box(x, 0, 7, 4, 9, 4, "ink")]),
  box(0, 9, 0, 40, 8, 18, "plum"),
  rod(-20, 13, 0, 4, 18, "plum", "z"),
  rod(20, 13, 0, 4, 18, "plum", "z"),
  ...[-14, 0, 14].map((x) => rod(x, 13, 9.4, 2.4, 1.6, "brass", "z")),
  ...parcel(-14, 11, 10, "sand"),
  ...parcel(1, 13, 14, "clay"),
  ...parcel(16, 10, 8, "brass"),
];
