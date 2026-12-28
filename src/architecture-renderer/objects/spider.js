import { ball, box, group } from "./kit.js";

/** Walks from page to page of a website, and brings back what it read. */
const side = [-1, 1];
const legs = side.flatMap((s) => [[-52, -3], [-18, 1], [16, 5], [48, 9]].flatMap(([a, z]) => {
  const turn = s > 0 ? -a : 180 + a;
  const [cos, sin] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
  return [
    group({ x: s * 5, y: 13, z, turn, roll: 30 }, box(7.5, 0, 0, 15, 2.6, 2.6, "ink")),
    group({ x: s * (5 + cos * 13), y: 20.5, z: z + sin * 13, turn, roll: -76 }, box(10.4, 0, 0, 21, 2.2, 2.2, "ink")),
  ];
}));
export default [
  ...legs,
  ball(0, 20, -8, 12.5, "plum"),
  box(0, 31.6, -8, 5, 1.6, 7, "brick"),
  ball(0, 16, 7, 8, "plum"),
  ...side.map((s) => ball(s * 3.2, 18.4, 14, 2, "cream")),
];
