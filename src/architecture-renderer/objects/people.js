import { ball, drum } from "./kit.js";

/** Two people who have an account. */
export default [
  ...[[9, -5, "leaf", "sand"], [-7, 5, "clay", "sand"]].flatMap(([x, z, c, skin]) => [drum(x, 0, z, 12, 5, c), drum(x, 5, z, 11, 17, c, 5.4), drum(x, 22, z, 6.6, 2.4, "ink"), ball(x, 32, z, 9, skin)]),
];
