import { arc, box, panel } from "./kit.js";

/** A gateway: one road in, one arch for each service behind it. */
const arch = (x) => [[x - 5.5, 0], [x + 5.5, 0], ...arc(x, 15, 5.5, 0, 180, 7)];
export default [
  box(0, 0, 0, 48, 2, 26, "wood"),
  panel(0, 2, 0, [[-23, 0], [23, 0], [23, 27], [-23, 27]], 13, "clay", [arch(-15), arch(0), arch(15)]),
  box(0, 29, 0, 49, 4, 17, "cream"),
  ...[-15, 0, 15].map((x) => box(x, 33, 0, 9, 7, 9, "clay")),
  ...[-15, 0, 15].map((x) => box(x, 40, 0, 11, 2.5, 11, "cream")),
];
