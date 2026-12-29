// A drawing without words, small enough to load for every project at once (lists, the monitor in
// the room). Only what can be seen at a third of the size is kept: of an object, its colour.
export const miniature = (architecture, drawing, objects) => ({
  width: drawing.width,
  height: drawing.height,
  zones: drawing.zones.flatMap((z) => z.rects.map((r) => [r.x, r.y, r.w, r.h])),
  parts: architecture.components.map((c) => {
    const { x, y, w, h } = drawing.boxes[c.id];
    return [x, y, w, h, objects[c.id].tile, c.outside ? 1 : 0, c.name, (c.tech ?? []).map((t) => t.split("@")[0])];
  }),
  lines: drawing.lines
    .filter((l) => l.type !== "discovery")
    .map((l) => [l.type, l.main ? 1 : 0, l.pieces.map((p) => p.points), l.dots]),
});
