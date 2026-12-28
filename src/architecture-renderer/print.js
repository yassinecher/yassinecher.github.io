import * as THREE from "three";
import { tileOf } from "./card.js";
import { inLines } from "./labels.js";

// Words on the 3D model: drawn on small canvases with the site's own typeface, then laid on the
// top of the blocks and on the floor.

const SCALE = 4;
const NAME = 16.5;
const FONT = '"Archivo Variable", sans-serif';

export const fontsReady = () => (document.fonts?.load ? Promise.all([document.fonts.load(`620 20px ${FONT}`), document.fonts.load(`400 20px ${FONT}`)]).catch(() => {}) : Promise.resolve());

/** Writes `text`, narrower if it has to be, never cut. */
const write = (ctx, text, x, y, { size, weight = 620, room = Infinity, align = "left" }) => {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  if ("fontStretch" in ctx) {
    for (const stretch of ["semi-condensed", "condensed", "extra-condensed"]) {
      ctx.fontStretch = stretch;
      if (ctx.measureText(text).width <= room) break;
    }
  }
  const squeeze = Math.min(1, room / ctx.measureText(text).width);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(squeeze, 1);
  ctx.fillText(text, 0, 0);
  ctx.restore();
};

const canvasOf = (w, h) => {
  const canvas = document.createElement("canvas");
  canvas.width = w * SCALE;
  canvas.height = h * SCALE;
  const ctx = canvas.getContext("2d");
  ctx.scale(SCALE, SCALE);
  return [canvas, ctx];
};
const texture = (canvas) => {
  const map = new THREE.CanvasTexture(canvas);
  map.encoding = THREE.sRGBEncoding;
  map.anisotropy = 8;
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  return map;
};

/** The top of a block: its number, its name, and the colour its object stands on. */
export const topOf = (part, colors, { on, hollow, tint }) => {
  const { box } = part;
  const [canvas, ctx] = canvasOf(box.w, box.h);
  const tile = tileOf(box);
  const ink = on ? colors["on-mark"] : hollow ? colors.chalk : colors["part-ink"];
  if (!on && !hollow) {
    ctx.fillStyle = tint;
    ctx.fillRect(tile.x, tile.y, tile.w, tile.h);
  }
  const tag = box.terminal ? { x: 0, y: 0, w: 24, h: box.h } : { x: 8, y: 6, w: 24, h: 17 };
  ctx.fillStyle = ink;
  ctx.fillRect(tag.x, tag.y, tag.w, tag.h);
  ctx.fillStyle = on ? colors.mark : hollow ? colors.sheet : colors.part;
  write(ctx, String(part.n), tag.x + tag.w / 2, tag.y + tag.h / 2 + 4.5, { size: 12.5, weight: 700, align: "center" });
  ctx.fillStyle = ink;
  const left = box.terminal ? 32 : 9;
  const room = (box.tall ? box.w : tile.x) - left - 5;
  const lines = inLines(part.name, room, NAME);
  const top = box.terminal ? (box.h - lines.length * 17) / 2 + 13 : lines.length > 1 ? 38 : 44;
  lines.forEach((line, i) => write(ctx, line, left, top + i * 17, { size: NAME, room }));
  return texture(canvas);
};

/** One line of text on its own: { map, w, h } in drawing units. */
export const label = (text, color, size = 15, weight = 500) => {
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = `${weight} ${size}px ${FONT}`;
  const w = Math.ceil(ctx.measureText(text).width) + 4;
  const h = Math.ceil(size * 1.4);
  const [canvas, on] = canvasOf(w, h);
  on.fillStyle = color;
  write(on, text, 1, size * 1.05, { size, weight, room: w - 2 });
  return { map: texture(canvas), w, h };
};
