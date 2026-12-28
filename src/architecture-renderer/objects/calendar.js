import { box, panel, rod } from "./kit.js";

/** A month on a stand: programmes, sessions, appointments. */
const day = (column, row, paint) => box(-13 + column * 8.6, 7 + row * 8, 8.4, 6, 5.5, 1.2, paint);
export default [
  box(0, 0, 0, 42, 4, 20, "wood"),
  box(0, 4, 0, 38, 34, 14, "cream"),
  box(0, 30, 7.6, 38, 8, 1.4, "brick"),
  ...[0, 1, 2, 3].flatMap((c) => [0, 1, 2].filter((r) => !(c === 3 && r === 0)).map((r) => day(c, r, c === 1 && r === 1 ? "brass" : "sand"))),
  rod(-10, 38, 3, 3, 3, "ink"),
  rod(10, 38, 3, 3, 3, "ink"),
];
