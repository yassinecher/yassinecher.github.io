import * as THREE from "three";
import { lightOn, shade } from "./objects/paints.js";
import { edgesOf, shapesOf } from "./objects/solids.js";

// Geometry of the 3D model, built from the same boxes and routes as the plan. One drawing pixel is
// one unit; x goes right, z goes down the page, y goes up.

/** Light comes from above and in front: a drawing convention, not a lamp. Shadows are warm, not grey. */
const FRONT = [0.9, 0.7, 0.62];
const SIDE = [0.76, 0.52, 0.5];

/** A block one unit high (it is stretched to its height), and its edges as pairs of points. */
export function block(w, h) {
  const corners = [[0, 0], [w, 0], [w, h], [0, h]];
  const position = corners.flatMap(([x, z]) => [x, 1, z]);
  const color = corners.flatMap(() => [1, 1, 1]);
  const index = [0, 2, 1, 0, 3, 2];
  const edges = [];
  corners.forEach(([ax, az], i) => {
    const [bx, bz] = corners[(i + 1) % 4];
    const at = position.length / 3;
    position.push(ax, 0, az, bx, 0, bz, bx, 1, bz, ax, 1, az);
    for (let k = 0; k < 4; k++) color.push(...(i === 2 ? FRONT : SIDE));
    index.push(at, at + 1, at + 2, at, at + 2, at + 3);
    edges.push([ax, 1, az], [bx, 1, bz], [ax, 0, az], [bx, 0, bz], [ax, 0, az], [ax, 1, az]);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  geometry.setIndex(index);
  return { geometry, edges };
}

const RIM = 0.7; // how far the outline of an object stands out

/**
 * An object (objects/kit.js) for the model: { geometry, outline, edges }. `outline` is the same
 * object a little larger; seen from the inside only, it draws the contour whatever the angle.
 */
export function objectOf(solids) {
  const faces = { position: [], color: [] };
  const rim = [];
  const edges = [];
  const tone = new THREE.Color();
  for (const { paint, faces: list, ball } of shapesOf(solids)) {
    if (ball) {
      const sphere = new THREE.SphereGeometry(ball.r, 18, 12).toNonIndexed();
      const [p, n] = [sphere.attributes.position.array, sphere.attributes.normal.array];
      for (let i = 0; i < p.length; i += 3) {
        const face = i - (i % 9);
        const mean = [0, 1, 2].map((k) => (n[face + k] + n[face + 3 + k] + n[face + 6 + k]) / 3);
        faces.position.push(p[i] + ball.centre[0], p[i + 1] + ball.centre[1], p[i + 2] + ball.centre[2]);
        faces.color.push(...tone.set(shade(paint, lightOn(mean))).toArray());
        rim.push(...[0, 1, 2].map((k) => p[i + k] + n[i + k] * RIM + ball.centre[k]));
      }
      continue;
    }
    // Every corner is pushed out along the mean of the faces that meet there
    const push = new Map();
    const name = (p) => p.map((c) => Math.round(c * 50)).join();
    for (const { points, holes, normal } of list) for (const p of [points, ...holes].flat()) {
      if (!push.has(name(p))) push.set(name(p), []);
      const known = push.get(name(p));
      if (!known.some((m) => m[0] * normal[0] + m[1] * normal[1] + m[2] * normal[2] > 0.98)) known.push(normal);
    }
    const out = (p) => {
      const sum = push.get(name(p)).reduce((a, n) => [a[0] + n[0], a[1] + n[1], a[2] + n[2]], [0, 0, 0]);
      const length = Math.hypot(...sum) || 1;
      return p.map((c, k) => c + (sum[k] / length) * RIM * 1.3);
    };
    for (const { points, holes, normal } of list) {
      const all = [points, ...holes].flat();
      // Laid flat along the axis it faces most
      const [u, v] = [[1, 2], [0, 2], [0, 1]][[0, 1, 2].reduce((best, k) => (Math.abs(normal[k]) > Math.abs(normal[best]) ? k : best), 0)];
      const flat = (loop) => loop.map((p) => new THREE.Vector2(p[u], p[v]));
      const color = tone.set(shade(paint, lightOn(normal))).toArray();
      for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(flat(points), holes.map(flat))) {
        const [p, q, r] = [all[a], all[b], all[c]];
        const turn = [0, 1, 2].reduce((sum, k) => {
          const [i, j] = [(k + 1) % 3, (k + 2) % 3];
          return sum + ((q[i] - p[i]) * (r[j] - p[j]) - (q[j] - p[j]) * (r[i] - p[i])) * normal[k];
        }, 0);
        for (const corner of turn < 0 ? [p, r, q] : [p, q, r]) {
          faces.position.push(...corner);
          faces.color.push(...color);
          rim.push(...out(corner));
        }
      }
    }
    for (const { a, b, sharp } of edgesOf(list)) if (sharp) edges.push(a, b);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(faces.position, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(faces.color, 3));
  const outline = new THREE.BufferGeometry();
  outline.setAttribute("position", new THREE.Float32BufferAttribute(rim, 3));
  return { geometry, outline, edges };
}

/** A route with rounded corners, as points close enough to look like a curve. */
export const smooth = (points, radius = 7) => {
  const out = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const [p, c, n] = [points[i - 1], points[i], points[i + 1]];
    const before = Math.hypot(c[0] - p[0], c[1] - p[1]);
    const after = Math.hypot(n[0] - c[0], n[1] - c[1]);
    const r = Math.min(radius, before / 2, after / 2);
    const a = [c[0] + ((p[0] - c[0]) / before) * r, c[1] + ((p[1] - c[1]) / before) * r];
    const b = [c[0] + ((n[0] - c[0]) / after) * r, c[1] + ((n[1] - c[1]) / after) * r];
    for (let k = 0; k <= 5; k++) {
      const t = k / 5;
      const [u, v, s] = [(1 - t) ** 2, 2 * t * (1 - t), t * t];
      out.push([a[0] * u + c[0] * v + b[0] * s, a[1] * u + c[1] * v + b[1] * s]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
};

/** Cuts a line into the strokes of its dash pattern. */
const strokes = (points, dash) => {
  if (!dash) return [points];
  const list = [];
  let on = true;
  let k = 0;
  let left = dash[0];
  let now = [points[0]];
  for (let i = 1; i < points.length; i++) {
    let a = points[i - 1];
    const b = points[i];
    let length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    while (length > left) {
      const t = left / length;
      a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      length -= left;
      if (on) list.push([...now, a]);
      on = !on;
      k = (k + 1) % dash.length;
      left = dash[k];
      now = [a];
    }
    left -= length;
    if (on) now.push(b);
  }
  if (on && now.length > 1) list.push(now);
  return list;
};

/** Lines painted on the floor: flat strips, dots at the branches, arrow heads. */
export function paint({ routes = [], width = 2, dash = null, dots = [], dot = 3, heads = [] }) {
  const position = [];
  const index = [];
  for (const route of routes) {
    for (const points of strokes(smooth(route), dash)) {
      const start = position.length / 3;
      points.forEach((p, i) => {
        const a = points[Math.max(0, i - 1)];
        const b = points[Math.min(points.length - 1, i + 1)];
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const [nx, nz] = [(-(b[1] - a[1]) / length) * (width / 2), ((b[0] - a[0]) / length) * (width / 2)];
        position.push(p[0] + nx, 0, p[1] + nz, p[0] - nx, 0, p[1] - nz);
        if (i) {
          const k = start + i * 2;
          index.push(k - 2, k - 1, k, k - 1, k + 1, k);
        }
      });
    }
  }
  for (const [x, z] of dots) {
    const centre = position.length / 3;
    position.push(x, 0, z);
    for (let i = 0; i < 16; i++) position.push(x + Math.cos((i / 8) * Math.PI) * dot, 0, z + Math.sin((i / 8) * Math.PI) * dot);
    for (let i = 0; i < 16; i++) index.push(centre, centre + 1 + i, centre + 1 + ((i + 1) % 16));
  }
  for (const { x, y, dx, dy } of heads) {
    const at = position.length / 3;
    position.push(x, 0, y, x - dx * 10 - dy * 5, 0, y - dy * 10 + dx * 5, x - dx * 10 + dy * 5, 0, y - dy * 10 - dx * 5);
    index.push(at, at + 1, at + 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setIndex(index);
  return geometry;
}
