import { group } from "./kit.js";

// "drum+bell" is a bell on a drum: the database of the notifications. The part before the plus says
// what kind of thing it is, the part after says what it is about.

const STAND = { drum: {}, window: { x: -2 }, phone: { x: -8 } };
const TOPIC = {
  drum: { y: 27, size: 0.64 }, // on the lid
  window: { x: 13, z: 13, size: 0.66 }, // in front of the page
  phone: { x: 10, z: 13, size: 0.66 }, // in front of the screen
};

export const BASES = Object.keys(TOPIC);

export const compose = (name, base, topic) => (topic ? [group(STAND[name], ...base), group(TOPIC[name], ...topic)] : base);
