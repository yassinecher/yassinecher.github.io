import { box, circle, group, panel } from "./kit.js";

/** A letter: an e-mail sent to a person. */
export default [
  box(0, 0, -3, 30, 4, 14, "wood"),
  group(
    { y: 3, lean: -8 },
    box(0, 0, 0, 44, 30, 4, "cream"),
    panel(0, 0, 2.6, [[-22, 30], [22, 30], [0, 11]], 1.4, "sand"),
    panel(0, 12.5, 4, circle(4.6, 14), 1.8, "brick"),
  ),
];
