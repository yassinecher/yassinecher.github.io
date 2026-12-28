import { ball, drum } from "./kit.js";

/** An idea of something to do. */
export default [
  drum(0, 0, 0, 5, 3, "ink", 7.6),
  ...[3, 6.6, 10.2].map((y) => drum(0, y, 0, 8, 3, "sand")),
  drum(0, 13.8, 0, 8, 10, "brass", 14.4),
  ball(0, 32, 0, 17, "brass"),
];
