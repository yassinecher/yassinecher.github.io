/** A right-angled route with its corners rounded. */
export const curve = (points, radius = 7) => {
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [p, c, n] = [points[i - 1], points[i], points[i + 1]];
    const before = Math.hypot(c[0] - p[0], c[1] - p[1]);
    const after = Math.hypot(n[0] - c[0], n[1] - c[1]);
    const r = Math.min(radius, before / 2, after / 2);
    const a = [c[0] + ((p[0] - c[0]) / before) * r, c[1] + ((p[1] - c[1]) / before) * r];
    const b = [c[0] + ((n[0] - c[0]) / after) * r, c[1] + ((n[1] - c[1]) / after) * r];
    d += `L${a[0]} ${a[1]}Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`;
  }
  const end = points[points.length - 1];
  return `${d}L${end[0]} ${end[1]}`;
};

/** A rectangle with round corners: [left top, right top, right bottom, left bottom]. */
export const card = (x, y, w, h, [a, b, c, d]) =>
  `M${x + a} ${y}H${x + w - b}${b ? `a${b} ${b} 0 0 1 ${b} ${b}` : ""}V${y + h - c}${c ? `a${c} ${c} 0 0 1-${c} ${c}` : ""}H${x + d}${d ? `a${d} ${d} 0 0 1-${d}-${d}` : ""}V${y + a}${a ? `a${a} ${a} 0 0 1 ${a}-${a}` : ""}Z`;
