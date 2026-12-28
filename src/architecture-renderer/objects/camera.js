import { box, rod } from "./kit.js";

/** Takes a picture in, gives it a name. */
export default [
  box(0, 0, 0, 46, 27, 16, "ink"),
  box(0, 9, 0, 46.6, 12, 16.6, "wood"),
  box(0, 27, 0, 18, 6, 12, "ink"),
  box(-16, 27, 0, 7, 3, 7, "brick"),
  rod(2, 14, 11, 12, 8, "sand", "z"),
  rod(2, 14, 15.4, 9.4, 1.8, "ink", "z"),
  rod(2, 14, 16.4, 6, 1.4, "glass", "z"),
  box(-17, 21.4, 8.6, 6, 4, 1.4, "cream"),
];
