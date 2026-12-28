// From solids (kit.js) to flat faces and edges in space. Used at build time for the pictures and in
// the browser for the 3D model.

const SIDES = 20; // of a drum

const rad = (degrees) => (degrees * Math.PI) / 180;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((c) => c / l);
};
/** Newell's method: right even when the first corners are in line. */
const normalOf = (points) => {
  const n = [0, 0, 0];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    n[0] += (a[1] - b[1]) * (a[2] + b[2]);
    n[1] += (a[2] - b[2]) * (a[0] + b[0]);
    n[2] += (a[0] - b[0]) * (a[1] + b[1]);
  });
  return unit(n);
};
const area = (outline) => outline.reduce((sum, [x, y], i) => sum + x * outline[(i + 1) % outline.length][1] - outline[(i + 1) % outline.length][0] * y, 0) / 2;
const turnedLeft = (outline) => (area(outline) < 0 ? [...outline].reverse() : outline);

/** An outline pushed from `a` to `b`: two caps and the sides between them. `at` puts it in space. */
const extrude = (outline, holes, a, b, at) => {
  const outer = turnedLeft(outline);
  const inner = holes.map((h) => turnedLeft(h).reverse());
  const faces = [
    { points: outer.map(([x, y]) => at(x, y, b)), holes: inner.map((h) => h.map(([x, y]) => at(x, y, b))) },
    { points: [...outer].reverse().map(([x, y]) => at(x, y, a)), holes: inner.map((h) => [...h].reverse().map(([x, y]) => at(x, y, a))) },
  ];
  for (const ring of [outer, ...inner]) {
    ring.forEach(([x, y], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      faces.push({ points: [at(x, y, a), at(u, v, a), at(u, v, b), at(x, y, b)], holes: [] });
    });
  }
  return faces;
};

const ring = (r, steps = SIDES) => Array.from({ length: steps }, (_, i) => [Math.cos((i / steps) * 2 * Math.PI) * r, Math.sin((i / steps) * 2 * Math.PI) * r]);

/** A cylinder or a cone between two circles. */
const lathe = (r, top, h, at) => {
  const [low, high] = [ring(r), ring(Math.max(top, 0.01))];
  const faces = [{ points: [...high].reverse().map(([x, z]) => at(x, h, z)), holes: [] }, { points: low.map(([x, z]) => at(x, 0, z)), holes: [] }];
  low.forEach(([x, z], i) => {
    const j = (i + 1) % low.length;
    faces.push({ points: [at(low[j][0], 0, low[j][1]), at(x, 0, z), at(high[i][0], h, high[i][1]), at(high[j][0], h, high[j][1])], holes: [] });
  });
  return faces;
};

const mover = ({ x = 0, y = 0, z = 0, turn = 0, lean = 0, roll = 0, size = 1 }) => {
  const [ct, st, cl, sl, cr, sr] = [Math.cos(rad(turn)), Math.sin(rad(turn)), Math.cos(rad(lean)), Math.sin(rad(lean)), Math.cos(rad(roll)), Math.sin(rad(roll))];
  return ([px, py, pz]) => {
    [px, py, pz] = [px * size, py * size, pz * size];
    [px, py] = [px * cr - py * sr, px * sr + py * cr];
    [py, pz] = [py * cl - pz * sl, py * sl + pz * cl];
    [px, pz] = [px * ct + pz * st, -px * st + pz * ct];
    return [px + x, py + y, pz + z];
  };
};

/** The list of solids of an object as faces: [{ paint, faces: [{ points, holes, normal }], ball? }]. */
export function shapesOf(solids, place = (p) => p) {
  const out = [];
  for (const solid of solids) {
    const [kind, ...v] = solid;
    if (kind === "group") {
      const inside = mover(v[0]);
      out.push(...shapesOf(v[1], (p) => place(inside(p))));
      continue;
    }
    const [x, y, z] = v;
    const at = (px, py, pz) => place([x + px, y + py, z + pz]);
    if (kind === "ball") {
      const [, , , r, paint] = v;
      const centre = place([x, y, z]);
      const edge = place([x + r, y, z]);
      out.push({ paint, faces: [], ball: { centre, r: Math.hypot(...sub(edge, centre)) } });
      continue;
    }
    let faces;
    let paint;
    if (kind === "box") {
      const [, , , w, h, d] = v;
      paint = v[6];
      faces = extrude([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], [], -d / 2, d / 2, at);
    } else if (kind === "drum") {
      paint = v[5];
      faces = lathe(v[3], v[6], v[4], at);
    } else if (kind === "rod") {
      const [, , , r, length, , axis] = v;
      paint = v[5];
      const put = axis === "x" ? (px, pz, py) => at(py, px, pz) : (px, pz, py) => at(px, pz, py);
      faces = extrude(ring(r), [], -length / 2, length / 2, put);
    } else if (kind === "panel") {
      paint = v[5];
      faces = extrude(v[3], v[6] ?? [], -v[4] / 2, v[4] / 2, at);
    } else if (kind === "slab") {
      paint = v[5];
      faces = extrude(v[3].map(([px, pz]) => [px, -pz]), (v[6] ?? []).map((h) => h.map(([px, pz]) => [px, -pz])), 0, v[4], (px, py, pz) => at(px, pz, -py));
    } else if (kind === "profile") {
      paint = v[5];
      // Seen from the left, z runs to the right: mirror it so that the faces still look outwards
      faces = extrude(v[3], [], -v[4] / 2, v[4] / 2, (pz, py, px) => at(-px, py, pz));
    }
    for (const face of faces) face.normal = normalOf(face.points);
    // Every solid is closed: if its faces look inwards (a mirrored one does), turn them all round
    out.push({ paint, faces: outwards(faces) });
  }
  return out;
}

const outwards = (faces) => {
  let volume = 0;
  for (const { points } of faces) for (let i = 1; i < points.length - 1; i++) {
    const n = cross(points[i], points[i + 1]);
    volume += points[0][0] * n[0] + points[0][1] * n[1] + points[0][2] * n[2];
  }
  if (volume >= 0) return faces;
  return faces.map(({ points, holes, normal }) => ({ points: [...points].reverse(), holes: holes.map((h) => [...h].reverse()), normal: normal.map((c) => -c) }));
};

/** The edges worth drawing: where two faces really meet at an angle, not along a curve. */
export const CREASE = Math.cos(rad(34));
export function edgesOf(faces) {
  const key = (p) => p.map((c) => Math.round(c * 50)).join();
  const edges = new Map();
  faces.forEach((face, f) => {
    for (const loop of [face.points, ...face.holes]) {
      loop.forEach((a, i) => {
        const b = loop[(i + 1) % loop.length];
        const [ka, kb] = [key(a), key(b)];
        if (ka === kb) return;
        const id = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
        if (!edges.has(id)) edges.set(id, { a, b, faces: [] });
        edges.get(id).faces.push(f);
      });
    }
  });
  return [...edges.values()].map((edge) => {
    const [n, m] = edge.faces.map((f) => faces[f].normal);
    return { ...edge, sharp: !m || n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < CREASE };
  });
}
