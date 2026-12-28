import { box, circle, panel } from "./kit.js";

/** A workflow: when this happens, do that. */
const gear = (r, teeth) => Array.from({ length: teeth * 4 }, (_, i) => { const a = ((i - 0.5) / (teeth * 4)) * 2 * Math.PI; const k = i % 4 < 2 ? r : r * 0.78; return [Math.cos(a) * k, Math.sin(a) * k]; });
export default [
  box(0, 0, 0, 40, 3, 18, "wood"),
  panel(-7, 19, 0, gear(17, 9), 7, "clay", [circle(4.6, 14)]),
  panel(13, 35, 1, gear(12, 7), 7, "brass", [circle(3.6, 12)]),
];
