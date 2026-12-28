// The solids every object is built from. An object stands on a square of 48 by 48 units centred on
// (0, 0): x goes right, y goes up, z comes towards you. A solid is plain data, so the same object
// becomes a picture (picture.js, at build time) and a shape of the 3D model (solids.js).

/** x and z are the middle, y is the bottom. */
export const box = (x, y, z, w, h, d, paint) => ["box", x, y, z, w, h, d, paint];
/** Upright; `top` is the radius at the top, for a cone or a cup. */
export const drum = (x, y, z, r, h, paint, top = r) => ["drum", x, y, z, r, h, paint, top];
/** Lying down, along x or along z. Here y is the middle. */
export const rod = (x, y, z, r, length, paint, axis = "x") => ["rod", x, y, z, r, length, paint, axis];
export const ball = (x, y, z, r, paint) => ["ball", x, y, z, r, paint];
/** An outline [[x, y], …] standing in front of you, `d` thick around z. */
export const panel = (x, y, z, outline, d, paint, holes = []) => ["panel", x, y, z, outline, d, paint, holes];
/** An outline [[x, z], …] lying down, `h` thick. */
export const slab = (x, y, z, outline, h, paint, holes = []) => ["slab", x, y, z, outline, h, paint, holes];
/** A profile [[z, y], …] seen from the side, `w` wide around x. */
export const profile = (x, y, z, outline, w, paint) => ["profile", x, y, z, outline, w, paint];
/** Moves a few solids together: turn is around the vertical, lean is forwards, roll is sideways. */
export const group = (place, ...solids) => ["group", place, solids];

// ---- outlines ----

const round1 = (v) => Math.round(v * 10) / 10;
/** Points of an arc around (x, y). Angles in degrees, 0 is to the right, going up. */
export const arc = (x, y, r, from, to, steps = 8, ry = r) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [round1(x + Math.cos(a) * r), round1(y + Math.sin(a) * ry)];
  });
export const circle = (r, steps = 18, x = 0, y = 0, ry = r) => arc(x, y, r, 0, 360, steps, ry).slice(0, -1);
/** A rectangle with round corners, from its bottom left corner. */
export const rounded = (w, h, r, x = -w / 2, y = 0) => [
  ...arc(x + w - r, y + r, r, -90, 0, 3),
  ...arc(x + w - r, y + h - r, r, 0, 90, 3),
  ...arc(x + r, y + h - r, r, 90, 180, 3),
  ...arc(x + r, y + r, r, 180, 270, 3),
];
export const star = (points, r, inner, x = 0, y = 0) =>
  Array.from({ length: points * 2 }, (_, i) => {
    const a = (i / points) * Math.PI + Math.PI / 2;
    const k = i % 2 ? inner : r;
    return [round1(x + Math.cos(a) * k), round1(y + Math.sin(a) * k)];
  });
