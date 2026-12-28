import { box } from "./kit.js";

/** Small drawers, one for each thing that can be asked. */
export default [
  box(0, 0, 0, 40, 3, 22, "ink"),
  box(0, 3, 0, 42, 42, 22, "wood"),
  ...[-14, 0, 14].flatMap((x) => [5, 18, 31].flatMap((y) => [box(x, y, 11.4, 12, 11.5, 1.6, (x + y) % 4 === 1 ? "clay" : "sand"), box(x, y + 4.4, 12.8, 4, 2.4, 1.4, "ink")])),
];
