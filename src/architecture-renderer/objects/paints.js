// The paints of the objects: the colours of the room on the home page. Light comes from above and
// a little from the front; what it does not reach turns to plum, not to grey.

export const PAINTS = {
  cream: "#fff4e4",
  sand: "#efc99d",
  wood: "#bd7440",
  clay: "#e2703f",
  brick: "#b03a26",
  brass: "#e5a52f",
  rose: "#f0a591",
  plum: "#84405f",
  leaf: "#8fa24a",
  pine: "#47765a",
  glass: "#b5d6c8",
  ink: "#4a2323",
};
/** The colour laid under an object, by its main paint. */
export const TINTS = {
  cream: "#f8d7b0",
  sand: "#f7d09c",
  wood: "#eec298",
  clay: "#f9bb99",
  brick: "#f2a894",
  brass: "#fbda8c",
  rose: "#fac8ba",
  plum: "#dfbacb",
  leaf: "#dadfa4",
  pine: "#b9d5b8",
  glass: "#cbe5d8",
  ink: "#dcbdae",
};
export const OUTLINE = "#3b1a1c";
const SHADOW = "#571c33";

const LIGHT = [-0.2, 0.86, 0.47];
const LEVELS = 8;
/** How much light a face gets, from 0 to 1, in a few steps. */
export const lightOn = ([x, y, z]) => Math.round(Math.max(0, x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]) * LEVELS) / LEVELS;

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const shadow = channels(SHADOW);
/** A paint under that much light. */
export const shade = (paint, light) => {
  const k = 0.42 * (1 - Math.min(1, light / 0.86)) ** 1.15;
  return `#${channels(PAINTS[paint] ?? paint)
    .map((c, i) => Math.round(c + (shadow[i] - c) * k).toString(16).padStart(2, "0"))
    .join("")}`;
};
