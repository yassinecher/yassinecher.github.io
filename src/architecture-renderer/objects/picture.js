import { lightOn, shade } from "./paints.js";
import { edgesOf, shapesOf } from "./solids.js";

// A picture of an object, seen from its left and from above, as light as an SVG can be: flat
// colours and one dark outline, like the drawings of a comic. Made at build time.

const TURN = (-32 * Math.PI) / 180;
const TILT = (30 * Math.PI) / 180;
const [ST, CT, SE, CE] = [Math.sin(TURN), Math.cos(TURN), Math.sin(TILT), Math.cos(TILT)];
const EYE = [ST * CE, SE, CT * CE];
export const FINE = 4; // steps per unit: whole numbers make a shorter file

const flat = ([x, y, z]) => [(x * CT - z * ST) * FINE, -(-x * ST * SE + y * CE - z * CT * SE) * FINE];
const facing = (n) => n[0] * EYE[0] + n[1] * EYE[1] + n[2] * EYE[2] > 0.001;

const bounds = ({ faces, ball }) => {
  const points = ball ? [ball.centre.map((c) => c - ball.r), ball.centre.map((c) => c + ball.r)] : faces.flatMap((f) => f.points);
  return [0, 1, 2].map((i) => [Math.min(...points.map((p) => p[i])), Math.max(...points.map((p) => p[i]))]);
};

/** Farthest first. One solid hides another only from in front, from above or from the left. */
const inOrder = (shapes) => {
  const list = shapes.map((shape, i) => ({ shape, i, b: bounds(shape), after: new Set() }));
  const E = 0.05;
  const behind = (a, b) => a[2][1] <= b[2][0] + E || a[1][1] <= b[1][0] + E || a[0][0] >= b[0][1] - E;
  for (const p of list) for (const q of list) {
    if (p.i >= q.i) continue;
    const [pq, qp] = [behind(p.b, q.b), behind(q.b, p.b)];
    if (pq && qp) continue;
    if (qp) p.after.add(q);
    else q.after.add(p); // also when they touch: the later one in the list is in front
  }
  const out = [];
  const left = new Set(list);
  while (left.size) {
    const next = [...left].find((p) => ![...p.after].some((q) => left.has(q))) ?? [...left][0];
    left.delete(next);
    out.push(next.shape);
  }
  return out;
};

const surface = (points) => points.reduce((sum, [x, y], i) => sum + x * points[(i + 1) % points.length][1] - points[(i + 1) % points.length][0] * y, 0) / 2;

const whole = ([x, y]) => [Math.round(x), Math.round(y)];
/** A closed or open path with whole, relative steps. */
const steps = (list, closed = true) => {
  let d = `M${list[0][0]} ${list[0][1]}l`;
  d += list
    .slice(1)
    .map(([x, y], i) => `${x - list[i][0]} ${y - list[i][1]}`)
    .join(" ")
    .replace(/ -/g, "-");
  return d + (closed ? "z" : "");
};

/** Edges that follow each other become one line. */
const chains = (edges) => {
  const left = edges.map(({ a, b }) => [whole(flat(a)), whole(flat(b))]).filter(([a, b]) => a[0] !== b[0] || a[1] !== b[1]);
  const lines = [];
  const same = (p, q) => p[0] === q[0] && p[1] === q[1];
  while (left.length) {
    const line = left.pop();
    for (let found = true; found; ) {
      found = false;
      for (let i = 0; i < left.length; i++) {
        const [a, b] = left[i];
        const [first, last] = [line[0], line[line.length - 1]];
        if (same(a, last)) line.push(b);
        else if (same(b, last)) line.push(a);
        else if (same(b, first)) line.unshift(a);
        else if (same(a, first)) line.unshift(b);
        else continue;
        left.splice(i, 1);
        found = true;
        break;
      }
    }
    lines.push(line);
  }
  return lines;
};

const disc = ([cx, cy], radius) => {
  const r = Math.round(radius);
  return `M${Math.round(cx) - r} ${Math.round(cy)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0-${r * 2} 0z`;
};

/** Faces side by side with the same colour become one shape: the edges they share go away. */
const together = (loops) => {
  const from = new Map();
  const name = (p) => p.join();
  const drop = (a, b) => {
    const list = from.get(name(a));
    const i = list ? list.findIndex((p) => p[0] === b[0] && p[1] === b[1]) : -1;
    if (i < 0) return false;
    list.splice(i, 1);
    return true;
  };
  for (const loop of loops) {
    const points = loop.map((p) => whole(flat(p)));
    points.forEach((a, i) => {
      const b = points[(i + 1) % points.length];
      if ((a[0] === b[0] && a[1] === b[1]) || drop(b, a)) return;
      if (!from.has(name(a))) from.set(name(a), []);
      from.get(name(a)).push(b);
    });
  }
  let d = "";
  for (const [start, list] of from) {
    while (list.length) {
      const path = [start.split(",").map(Number)];
      for (let next = list.pop(); next; next = from.get(name(next))?.pop()) {
        if (name(next) === start) break;
        path.push(next);
      }
      if (path.length > 2) d += steps(path);
    }
  }
  return d;
};

/**
 * { box: [x, y, w, h], markup, paint } : <path> elements. Fills carry their colour in `color` and
 * lines have the class "l", so that a board can redraw an object in outline (sheet.css, .object).
 * `paint` is the one that covers most of it.
 */
export function picture(solids) {
  let markup = "";
  const seen = [];
  const covers = {};
  for (const { paint, faces, ball } of inOrder(shapesOf(solids))) {
    if (ball) {
      const c = flat(ball.centre);
      const r = ball.r * FINE;
      seen.push([c[0] - r, c[1] - r], [c[0] + r, c[1] + r]);
      covers[paint] = (covers[paint] ?? 0) + Math.PI * r * r;
      markup += `<path color="${shade(paint, 0.4)}" d="${disc(c, r)}"/><path color="${shade(paint, 0.86)}" d="${disc([c[0] - r * 0.22, c[1] - r * 0.26], r * 0.66)}"/><path class="l" d="${disc(c, r)}"/>`;
      continue;
    }
    const shown = faces.filter((f) => facing(f.normal));
    // Faces with the same light become one path
    const byColor = new Map();
    for (const f of shown) {
      const color = shade(paint, lightOn(f.normal));
      if (!byColor.has(color)) byColor.set(color, []);
      byColor.get(color).push(f.points, ...f.holes);
      seen.push(...f.points.map(flat));
      covers[paint] = (covers[paint] ?? 0) + Math.abs(surface(f.points.map(flat)));
    }
    for (const [color, loops] of byColor) markup += `<path color="${color}" d="${together(loops)}"/>`;
    const visible = edgesOf(faces).filter((e) => {
      const front = e.faces.filter((f) => facing(faces[f].normal)).length;
      return front && (front < e.faces.length || e.sharp);
    });
    const lines = chains(visible).map((line) => steps(line, false)).join("");
    if (lines) markup += `<path class="l" d="${lines}"/>`;
  }
  const xs = seen.map((p) => p[0]);
  const ys = seen.map((p) => p[1]);
  const [x, y] = [Math.floor(Math.min(...xs)) - 4, Math.floor(Math.min(...ys)) - 4];
  const main = Object.keys(covers).filter((p) => p !== "ink").sort((a, b) => covers[b] - covers[a])[0] ?? "ink";
  return { box: [x, y, Math.ceil(Math.max(...xs)) + 4 - x, Math.ceil(Math.max(...ys)) + 4 - y], markup, paint: main };
}
