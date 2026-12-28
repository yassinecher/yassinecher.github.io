// Where things stand on the card of a part. The plan, the 3D model and the small drawings use the
// same places.

import { FINE } from "./objects/picture.js";

export const TILE = 58; // the coloured end of a card, where its object stands
export const HEAD = 78; // on a card several rows high, the words come first and the object below

/** The coloured area under the object: { x, y, w, h } inside the card. */
export const tileOf = ({ w, h, terminal, tall }) => {
  if (tall) return { x: 0, y: HEAD, w, h: h - HEAD };
  const width = terminal ? 50 : TILE;
  return { x: w - width, y: 0, w: width, h };
};

/** Where the picture of the object goes, and at which scale. It may stand a little taller than its card. */
export const standing = (box, [x, y, w, h]) => {
  const tile = tileOf(box);
  const [pw, ph] = [w / FINE, h / FINE];
  const [room, high, most] = box.tall ? [tile.w - 40, Math.min(170, tile.h - 40), 2.6] : box.terminal ? [44, tile.h - 3, 1] : [TILE - 6, tile.h + 2, 1.1];
  const scale = Math.min(room / pw, high / ph, most);
  const left = tile.x + (tile.w - pw * scale) / 2;
  const top = box.tall ? tile.y + (tile.h - ph * scale) / 2 : box.h - (box.terminal ? 1 : 3) - ph * scale;
  const k = scale / FINE;
  return { k, x: left - x * k, y: top - y * k };
};
