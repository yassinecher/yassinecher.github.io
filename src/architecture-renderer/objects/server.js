import { box } from "./kit.js";

/** A machine that answers: a server. */
export default [
  box(0, 0, 0, 30, 3, 24, "ink"),
  ...[0, 1, 2, 3].flatMap((i) => [box(0, 3 + i * 11, 0, 28, 10, 22, i % 2 ? "rose" : "clay"), box(-7, 6.4 + i * 11, 11.4, 9, 3, 1, "ink"), box(5, 6.6 + i * 11, 11.4, 2.6, 2.6, 1, "brass"), box(10, 6.6 + i * 11, 11.4, 2.6, 2.6, 1, "leaf")]),
];
