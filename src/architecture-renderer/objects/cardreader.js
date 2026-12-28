import { box, group, panel, rounded } from "./kit.js";

/** Takes a card, and says yes or no: payments. */
export default [
  group({ y: 1, z: 4, lean: -20 }, box(6, 32, -2, 18, 16, 1.6, "brass"), box(6, 41, -1, 18, 3, 0.6, "ink"), panel(0, 0, 0, rounded(30, 38, 4), 9, "plum"), box(0, 24, 5, 22, 9, 1, "glass"), ...[-7, 0, 7].flatMap((x) => [5, 11, 17].map((y) => box(x, y, 5, 5, 4, 1.2, y === 5 ? (x < 0 ? "brick" : x ? "leaf" : "brass") : "cream")))),
];
