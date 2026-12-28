import { drum } from "./kit.js";

/** Money coming in and going out. */
export default [
  ...[[-13, 2, 5], [1, -5, 9], [14, 4, 3]].flatMap(([x, z, n]) => Array.from({ length: n }, (_, i) => drum(x + (i % 2 ? 0.7 : 0), i * 4, z, 9, 3.8, i % 3 === 1 ? "clay" : "brass"))),
];
