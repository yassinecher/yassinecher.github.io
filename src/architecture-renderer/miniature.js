// A drawing without words, small enough to load for every project at once (lists, the monitor in
// the room). Only what can be seen at a third of the size is kept: of an object, its colour.
export const miniature = (architecture, drawing, objects) => ({
  width: drawing.width,
  height: drawing.height,
  zones: drawing.zones.flatMap((z) => z.rects.map((r) => [r.x, r.y, r.w, r.h])),
  parts: architecture.components.map((c) => {
    const { x, y, w, h } = drawing.boxes[c.id];
    const doubt = c.status === "planned" || c.status === "unknown";
    // Hollow: another company's service (1), not built or not seen (2), from the CV only (3)
    const hollow = doubt ? 2 : c.outside ? 1 : c.status === "stated" ? 3 : 0;
    return [x, y, w, h, objects[c.id].tile, hollow, c.name, (c.tech ?? []).map((t) => t.split("@")[0])];
  }),
  lines: drawing.lines
    .filter((l) => l.type !== "discovery")
    .map((l) => [l.type, l.main ? 1 : 0, l.pieces.map((p) => p.points), l.dots]),
});
