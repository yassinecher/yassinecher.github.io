/**
 * From a project's architecture.json to geometry: where each box stands and which way each line
 * goes. Plain JavaScript with no dependency, run at build time by vite-plugins/drawings.js, so the
 * plan, the 3D model, the thumbnails and the parts list all share the same drawing.
 *
 * Boxes stand where the data puts them (`at: [column, row]`). Lines are routed by the machine: an
 * A* search on an 8 px grid, where a bend, a crossing or a tight squeeze costs something, repeated
 * from several starting orders to keep the cheapest drawing.
 *
 * Lines of the same type that leave the same part (or reach the same part) share a trunk, like a
 * cable harness: a dot marks a branch, and two lines that cross without a dot are not connected.
 *
 * Services run by other companies are drawn as terminals: lower boxes that can be stacked tightly,
 * like the terminal strip where a machine meets the outside world.
 */

export const G = 8; // grid step, px
export const BOX = { w: 184, h: 64 };
export const TERMINAL = { h: 48, pitch: 56 };
export const GAP = { x: 72, y: 32 };
const MARGIN = { x: 40, top: 56, bottom: 40 };

// What a route pays for
const COST = {
  bend: 7,
  cross: 11,
  corner: 45, // passing through another line's corner or end: unreadable
  overlap: 400, // running on top of another line
  tight: 1.1, // 8 px from a parallel line
  hug: 0.7, // 8 px from a box
  shared: 0.12, // following its own trunk
  side: 3, // leaving from the top or the bottom of a box
  newPort: 5, // a second way out for the same trunk
  nearPort: 5, // a port 8 px from someone else's
};

const DIRS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

const snap = (v) => Math.round(v / G) * G;

export const isTerminal = (c) => c.kind === "external";

/** Boxes, in px, and the number each part carries on the drawing. */
function placeBoxes(architecture) {
  const { components, zones } = architecture;
  const top = Math.min(...components.map((c) => c.at[1]));
  const left = Math.min(...components.map((c) => c.at[0]));
  const boxes = {};
  for (const c of components) {
    const terminal = isTerminal(c);
    boxes[c.id] = {
      x: MARGIN.x + (c.at[0] - left) * (BOX.w + GAP.x),
      y: MARGIN.top + snap((c.at[1] - top) * (BOX.h + GAP.y)) + (terminal ? (BOX.h - TERMINAL.h) / 2 : 0),
      w: BOX.w,
      h: terminal ? TERMINAL.h : c.span ? snap(c.span * (BOX.h + GAP.y) - GAP.y) : BOX.h,
      ...(terminal ? { terminal: true } : c.span > 1 && { tall: true }),
    };
  }
  // A column of terminals closer than one row apart becomes a strip with an even pitch
  const columns = new Map();
  for (const c of components) if (isTerminal(c)) columns.set(c.at[0], [...(columns.get(c.at[0]) || []), c]);
  for (const list of columns.values()) {
    list.sort((a, b) => a.at[1] - b.at[1]);
    const gaps = list.slice(1).map((c, i) => c.at[1] - list[i].at[1]);
    const least = Math.min(...gaps, Infinity);
    if (least > 0.8) continue;
    let y = MARGIN.top + snap((list[0].at[1] - top) * (BOX.h + GAP.y));
    boxes[list[0].id].y = y;
    gaps.forEach((gap, i) => (boxes[list[i + 1].id].y = y += snap((gap / least) * TERMINAL.pitch)));
  }
  // Numbered zone by zone, then from left to right and top to bottom, as a parts list reads
  const zoneOrder = Object.fromEntries(zones.map((z, i) => [z.id, i]));
  [...components]
    .sort((a, b) => zoneOrder[a.zone] - zoneOrder[b.zone] || a.at[0] - b.at[0] || a.at[1] - b.at[1])
    .forEach((c, i) => (boxes[c.id].n = i + 1));
  return boxes;
}

/** The tinted area behind each zone: one rectangle per column, joined where two columns meet. */
function placeZones(architecture, boxes) {
  const PAD = 16;
  return architecture.zones
    .map((zone) => {
      const byColumn = new Map();
      for (const c of architecture.components) {
        if (c.zone !== zone.id) continue;
        const b = boxes[c.id];
        const col = byColumn.get(b.x);
        if (!col) byColumn.set(b.x, { x: b.x, y: b.y, bottom: b.y + b.h });
        else {
          col.y = Math.min(col.y, b.y);
          col.bottom = Math.max(col.bottom, b.y + b.h);
        }
      }
      const columns = [...byColumn.values()].sort((a, b) => a.x - b.x);
      if (!columns.length) return null;
      const rects = columns.map((c) => ({ x: c.x - PAD, y: c.y - PAD, w: BOX.w + PAD * 2, h: c.bottom - c.y + PAD * 2 }));
      for (let i = 1; i < columns.length; i++) {
        const [a, b] = [columns[i - 1], columns[i]];
        if (b.x - a.x > BOX.w + GAP.x) continue;
        const y = Math.max(a.y, b.y);
        const bottom = Math.min(a.bottom, b.bottom);
        if (bottom > y) rects.push({ x: a.x + BOX.w, y: y - PAD, w: GAP.x, h: bottom - y + PAD * 2 });
      }
      // The name goes above the highest column (the first one when they are level)
      const head = columns.reduce((best, c) => (c.y < best.y ? c : best), columns[0]);
      return { id: zone.id, label: zone.label, rects, at: { x: head.x, y: head.y - PAD - 8 } };
    })
    .filter(Boolean);
}

/** Connections that share a trunk: same type and weight, same source or same target. */
export function groupNets(connections) {
  const weight = (c) => (c.main ? 1 : 0);
  const left = new Set(connections);
  const nets = [];
  while (left.size) {
    const groups = new Map();
    for (const c of left) {
      const state = c.status || "verified"; // a line that isn't built never hides in a trunk that is
      for (const key of [`${c.type}|${weight(c)}|${state}|from|${c.from}`, `${c.type}|${weight(c)}|${state}|to|${c.to}`]) {
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(c);
      }
    }
    let best = null;
    for (const [key, list] of groups) if (!best || list.length > best.list.length) best = { key, list };
    const members = best.list.length > 1 ? best.list : [[...left][0]];
    nets.push({ type: members[0].type, main: !!members[0].main, connections: members });
    members.forEach((c) => left.delete(c));
  }
  return nets;
}

/** A tiny binary heap of [priority, value]. */
class Heap {
  constructor() {
    this.p = [];
    this.v = [];
  }
  get size() {
    return this.p.length;
  }
  push(priority, value) {
    const { p, v } = this;
    let i = p.length;
    p.push(priority);
    v.push(value);
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (p[up] <= priority) break;
      p[i] = p[up];
      v[i] = v[up];
      i = up;
    }
    p[i] = priority;
    v[i] = value;
  }
  pop() {
    const { p, v } = this;
    const top = v[0];
    const priority = p.pop();
    const value = v.pop();
    const n = p.length;
    if (n) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= n) break;
        if (c + 1 < n && p[c + 1] < p[c]) c++;
        if (p[c] >= priority) break;
        p[i] = p[c];
        v[i] = v[c];
        i = c;
      }
      p[i] = priority;
      v[i] = value;
    }
    return top;
  }
}

/** The routing board: which grid edges are taken, by which net. */
class Board {
  constructor(width, height, boxes, zones) {
    this.cols = width / G + 1;
    this.rows = height / G + 1;
    const n = this.cols * this.rows;
    this.wall = new Uint8Array(n); // 1: inside a box, 2: 8 px from a box
    this.h = new Int16Array(n); // net on the edge going right from this point (0: free)
    this.v = new Int16Array(n); // net on the edge going down from this point
    this.port = new Int16Array(n); // net using this point of a box's outline
    this.g = new Float32Array(n * 4);
    this.seen = new Int32Array(n * 4);
    this.from = new Int32Array(n * 4);
    this.run = 0;
    for (const b of Object.values(boxes)) {
      const [x0, y0, x1, y1] = [b.x / G, b.y / G, (b.x + b.w) / G, (b.y + b.h) / G];
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const inside = x >= x0 && x <= x1 && y >= y0 && y <= y1;
          const at = y * this.cols + x;
          if (inside) this.wall[at] = 1;
          else if (!this.wall[at]) this.wall[at] = 2;
        }
      }
      // The number sits on the top left corner of the box: keep lines away from it
      if (!b.terminal) for (let x = x0 - 1; x <= x0 + 3; x++) this.wall[(y0 - 1) * this.cols + x] = 1;
    }
    // Nor do lines run through the name of a zone
    for (const { at, label } of zones) {
      const [x0, x1] = [Math.floor(at.x / G) - 1, Math.ceil((at.x + label.length * 7.4) / G)];
      for (let y = Math.floor((at.y - 14) / G); y <= Math.ceil((at.y + 2) / G); y++) {
        for (let x = x0; x <= Math.min(x1, this.cols - 1); x++) this.wall[y * this.cols + x] ||= 1;
      }
    }
  }

  /** Every point of a box's outline a line may leave from or arrive at. */
  ports(b) {
    if (b.ports) return b.ports;
    const list = [];
    const [x0, y0, w, h] = [b.x / G, b.y / G, b.w / G, b.h / G];
    const tall = h > BOX.h / G;
    for (let k = 1; k < h; k++) {
      const off = tall ? 0 : Math.abs(k - h / 2) * 0.45;
      list.push({ x: x0, y: y0 + k, dir: 2, cost: off });
      list.push({ x: x0 + w, y: y0 + k, dir: 0, cost: off });
    }
    for (let k = 2; k < w - 1 && !b.terminal; k++) {
      const off = COST.side + Math.abs(k - w / 2) * 0.12;
      if (k > 4) list.push({ x: x0 + k, y: y0, dir: 3, cost: off });
      list.push({ x: x0 + k, y: y0 + h, dir: 1, cost: off });
    }
    return (b.ports = list);
  }

  /** What another net already holds around a port. */
  portCost(p, net) {
    const at = p.y * this.cols + p.x;
    const own = this.port[at];
    if (own && own !== net.id) return Infinity;
    let cost = own === net.id ? 0 : net.portsUsed.size ? COST.newPort : 0;
    const step = p.dir % 2 === 0 ? this.cols : 1; // neighbours along the side of the box
    for (const n of [at - step, at + step]) if (this.port[n] && this.port[n] !== net.id) cost += COST.nearPort;
    return cost;
  }

  /** The cheapest way from box a to box b for this net, as grid points, or null. */
  search(a, b, net) {
    const { cols, rows, wall, h, v, g, seen, from } = this;
    const run = ++this.run;
    const heap = new Heap();
    const goals = new Map();
    for (const p of this.ports(b)) {
      const cost = p.cost + this.portCost(p, net);
      if (cost === Infinity) continue;
      const [dx, dy] = DIRS[p.dir];
      const at = (p.y + dy) * cols + p.x + dx;
      if (wall[at] === 1) continue;
      goals.set(at, [...(goals.get(at) || []), { p, cost, inward: (p.dir + 2) % 4 }]);
    }
    const [bx0, by0, bx1, by1] = [b.x / G, b.y / G, (b.x + b.w) / G, (b.y + b.h) / G];
    const guess = (x, y) => Math.max(bx0 - x, 0, x - bx1) + Math.max(by0 - y, 0, y - by1);

    const enter = (state, cost, prev, x, y) => {
      if (seen[state] === run && g[state] <= cost) return;
      seen[state] = run;
      g[state] = cost;
      from[state] = prev;
      heap.push(cost + guess(x, y) * 0.95, state);
    };

    const starts = new Map();
    for (const p of this.ports(a)) {
      const extra = this.portCost(p, net);
      if (extra === Infinity) continue;
      const [dx, dy] = DIRS[p.dir];
      const [x, y] = [p.x + dx, p.y + dy];
      const at = y * cols + x;
      if (wall[at] === 1) continue;
      const state = at * 4 + p.dir;
      starts.set(state, p);
      enter(state, p.cost + extra + 1, -1, x, y);
    }

    let best = null;
    while (heap.size) {
      const state = heap.pop();
      const at = state >> 2;
      const dir = state & 3;
      const cost = g[state];
      const x = at % cols;
      const y = (at - x) / cols;
      if (best && cost + guess(x, y) * 0.95 >= best.cost) break;

      const arrivals = goals.get(at);
      if (arrivals) {
        for (const { p, cost: portCost, inward } of arrivals) {
          if ((inward + 2) % 4 === dir) continue;
          const total = cost + 1 + portCost + (inward === dir ? 0 : COST.bend);
          if (!best || total < best.cost) best = { cost: total, state, port: p };
        }
      }

      for (let d = 0; d < 4; d++) {
        if ((d + 2) % 4 === dir) continue;
        const [dx, dy] = DIRS[d];
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const next = ny * cols + nx;
        if (wall[next] === 1) continue;

        const flat = d % 2 === 0;
        const edge = flat ? (d === 0 ? at : next) : d === 1 ? at : next;
        const taken = flat ? h[edge] : v[edge];
        let step = 1;
        if (taken === net.id) step = COST.shared;
        else {
          if (taken) step += COST.overlap;
          const side = flat ? cols : 1;
          const lane = flat ? h : v;
          const [l1, l2] = [lane[edge - side], lane[edge + side]];
          if (l1 && l1 !== net.id) step += COST.tight;
          if (l2 && l2 !== net.id) step += COST.tight;
          if (wall[next] === 2) step += COST.hug;
        }
        if (d !== dir) step += COST.bend;
        step += this.meet(at, dir, d, net.id);
        enter(next * 4 + d, cost + step, state, nx, ny);
      }
    }
    if (!best) return null;

    const points = [[best.port.x, best.port.y]];
    let state = best.state;
    let first = state;
    while (state !== -1) {
      const at = state >> 2;
      points.push([at % cols, Math.floor(at / cols)]);
      first = state;
      state = from[state];
    }
    const p = starts.get(first);
    points.push([p.x, p.y]);
    points.reverse();
    return points;
  }

  /** The price of going through a point where other nets already are. */
  meet(at, dirIn, dirOut, net) {
    const { cols, h, v } = this;
    const right = h[at];
    const left = h[at - 1];
    const down = v[at];
    const up = v[at - cols];
    let cost = 0;
    const others = new Set([right, left, down, up].filter((n) => n && n !== net));
    for (const o of others) {
      const across = left === o && right === o && up !== o && down !== o;
      const along = up === o && down === o && left !== o && right !== o;
      const straight = dirIn === dirOut;
      const flat = dirIn % 2 === 0;
      if (straight && ((flat && along) || (!flat && across))) cost += COST.cross;
      else cost += COST.corner;
    }
    return cost;
  }

  /** Writes (or, with id 0, wipes) a route. */
  mark(points, id) {
    const { cols } = this;
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1];
      const [bx, by] = points[i];
      if (ay === by) this.h[ay * cols + Math.min(ax, bx)] = id;
      else this.v[Math.min(ay, by) * cols + ax] = id;
    }
    for (const [x, y] of [points[0], points[points.length - 1]]) this.port[y * cols + x] = id;
  }
}

/** Routes one net: each member may follow the lines its trunk already has. */
function routeNet(board, net, boxes) {
  net.portsUsed = new Set();
  net.routes = {};
  // Closest first, so that the trunk grows outwards
  const far = (c) => {
    const [a, b] = [boxes[c.from], boxes[c.to]];
    return Math.abs(a.x - b.x) + Math.abs(a.y + a.h / 2 - b.y - b.h / 2);
  };
  for (const c of [...net.connections].sort((a, b) => far(a) - far(b))) {
    const points = board.search(boxes[c.from], boxes[c.to], net);
    if (!points) throw new Error(`No way to draw ${c.id} (${c.from} to ${c.to})`);
    board.mark(points, net.id);
    net.portsUsed.add(points[0].join()).add(points[points.length - 1].join());
    net.routes[c.id] = points;
  }
}

/** How good the drawing is as a whole: short, few bends, few crossings. */
function score(board, nets) {
  let total = 0;
  const { cols, h, v } = board;
  for (const net of nets) {
    const edges = new Set();
    for (const points of Object.values(net.routes)) {
      for (let i = 1; i < points.length; i++) {
        const [a, b] = [points[i - 1], points[i]];
        const key = `${Math.min(a[0], b[0])},${Math.min(a[1], b[1])},${a[1] === b[1] ? "h" : "v"}`;
        if (!edges.has(key)) {
          edges.add(key);
          total += 1;
        }
        const c = points[i + 1];
        if (c && (a[0] === b[0]) !== (b[0] === c[0])) total += COST.bend;
      }
    }
  }
  for (let y = 1; y < board.rows - 1; y++) {
    for (let x = 1; x < cols - 1; x++) {
      const at = y * cols + x;
      const flat = h[at] && h[at] === h[at - 1] ? h[at] : 0;
      const up = v[at] && v[at] === v[at - cols] ? v[at] : 0;
      if (flat && up && flat !== up) total += COST.cross * 1.5;
      if (h[at] && h[at + cols] && h[at] !== h[at + cols]) total += COST.tight;
      if (v[at] && v[at + 1] && v[at] !== v[at + 1]) total += COST.tight;
    }
  }
  return total;
}

// The same numbers on every machine, so a drawing never changes unless its data does
const random = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

function routeAll(nets, boxes, zones, width, height, tries) {
  let best = null;
  for (let t = 0; t < tries; t++) {
    const rand = random(t * 7919 + 17);
    const board = new Board(width, height, boxes, zones);
    const span = (net) => Math.max(...net.connections.map((c) => Math.abs(boxes[c.from].x - boxes[c.to].x) + Math.abs(boxes[c.from].y - boxes[c.to].y)));
    // The backbone first, then short lines, then the rest; later tries shuffle that order a little
    const order = [...nets].sort((a, b) => (a.main ? 0 : 1) - (b.main ? 0 : 1) || span(a) - span(b));
    if (t) for (let i = order.length - 1; i > 0; i--) if (rand() < 0.45) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    for (const net of order) routeNet(board, net, boxes);
    let now = score(board, nets);
    // Take each net out and lay it again now that the others are down
    for (let pass = 0; pass < 3; pass++) {
      for (const net of order) {
        for (const points of Object.values(net.routes)) board.mark(points, 0);
        routeNet(board, net, boxes);
      }
      const after = score(board, nets);
      if (after >= now) break;
      now = after;
    }
    now = score(board, nets);
    if (!best || now < best.score) best = { score: now, board, routes: new Map(nets.map((n) => [n, n.routes])) };
  }
  for (const [net, routes] of best.routes) net.routes = routes;
  return best;
}

const corners = (points) =>
  points.filter((p, i) => {
    const a = points[i - 1];
    const b = points[i + 1];
    return !a || !b || !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1]));
  });
const toPx = (points) => corners(points).map(([x, y]) => [x * G, y * G]);

/** Cuts a net into pieces between its branches, so that a shared trunk is drawn once. */
function pieces(net) {
  const links = new Map(); // point -> neighbours
  const users = new Map(); // edge -> connections
  const name = (p) => p.join();
  const edgeName = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
  for (const [id, points] of Object.entries(net.routes)) {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [name(points[i - 1]), name(points[i])];
      for (const [p, q] of [[a, b], [b, a]]) {
        if (!links.has(p)) links.set(p, new Set());
        links.get(p).add(q);
      }
      const e = edgeName(a, b);
      if (!users.has(e)) users.set(e, new Set());
      users.get(e).add(id);
    }
  }
  const signature = (a, b) => [...users.get(edgeName(a, b))].sort().join();
  const done = new Set();
  const list = [];
  const ends = [...links].filter(([, n]) => n.size !== 2).map(([p]) => p);
  for (const start of ends) {
    for (const second of links.get(start)) {
      if (done.has(edgeName(start, second))) continue;
      const path = [start, second];
      done.add(edgeName(start, second));
      while (links.get(path[path.length - 1]).size === 2) {
        const last = path[path.length - 1];
        const next = [...links.get(last)].find((p) => p !== path[path.length - 2]);
        if (!next || done.has(edgeName(last, next))) break;
        done.add(edgeName(last, next));
        path.push(next);
      }
      list.push({ ids: signature(start, second).split(","), points: toPx(path.map((p) => p.split(",").map(Number))) });
    }
  }
  const dots = [...links].filter(([, n]) => n.size > 2).map(([p]) => p.split(",").map((v) => v * G));
  return { list, dots };
}

/** Arrow heads: where each connection arrives, once per place. */
function arrowHeads(net) {
  const heads = new Map();
  for (const c of net.connections) {
    const points = net.routes[c.id];
    const [end, before] = [points[points.length - 1], points[points.length - 2]];
    const key = end.join();
    if (!heads.has(key)) heads.set(key, { x: end[0] * G, y: end[1] * G, dx: end[0] - before[0], dy: end[1] - before[1], ids: [] });
    heads.get(key).ids.push(c.id);
  }
  return [...heads.values()];
}

/**
 * The whole drawing.
 * `tries` is how many starting orders are compared: more is slower and sometimes tidier.
 */
export function layout(architecture, { tries = 14 } = {}) {
  const boxes = placeBoxes(architecture);
  const zones = placeZones(architecture, boxes);
  const all = Object.values(boxes);
  const width = Math.max(...all.map((b) => b.x + b.w)) + MARGIN.x;
  const height = Math.max(...all.map((b) => b.y + b.h)) + MARGIN.bottom;

  const nets = groupNets(architecture.connections);
  nets.forEach((net, i) => (net.id = i + 1));
  // Service discovery is hidden until asked for: it is laid last, where there is room left
  const shown = nets.filter((n) => n.type !== "discovery");
  const later = nets.filter((n) => n.type === "discovery");
  const { board, score: quality } = routeAll(shown, boxes, zones, width, height, tries);
  for (const net of later) routeNet(board, net, boxes);

  const routes = {};
  const lines = [];
  for (const net of nets) {
    const { list, dots } = pieces(net);
    for (const [id, points] of Object.entries(net.routes)) routes[id] = toPx(points);
    lines.push({
      type: net.type,
      main: net.main,
      status: net.connections[0].status || "verified",
      ids: net.connections.map((c) => c.id),
      pieces: list,
      dots,
      heads: arrowHeads(net),
    });
  }
  for (const b of all) delete b.ports;
  return { width, height, boxes, zones, routes, lines, quality: Math.round(quality) };
}
