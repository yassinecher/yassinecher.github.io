import { arc, box, drum, panel, slab, circle } from "./kit.js";

/** A bucket: where object storage puts files. */
const handle = [...arc(0, 0, 17, 0, 180, 12), ...arc(0, 0, 14.5, 180, 0, 12)];
export default [
  drum(0, 0, 0, 12, 26, "rose", 17),
  drum(0, 8, 0, 13.7, 3, "clay", 14.3),
  slab(0, 25, 0, circle(18.5, 20), 3, "clay", [circle(15, 20)]),
  box(-4, 22, 0, 12, 14, 3, "cream"),
  box(5, 21, 3, 11, 12, 3, "leaf"),
  panel(0, 26, 0, handle, 2.4, "ink"),
];
