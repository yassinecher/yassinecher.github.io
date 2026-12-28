import { Line } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { readColors } from "../design-system/colors.js";
import { useLights } from "../lib/theme.js";
import { tileOf } from "./card.js";
import { isHollow, pathOf } from "./graph.js";
import { LINES } from "./lines.js";
import { fontsReady, label, topOf } from "./print.js";
import { OUTLINE } from "./objects/paints.js";
import { block, objectOf, paint, smooth } from "./solid.js";
import { calm } from "./useViewer.js";
import { digits, t } from "../i18n/language.js";

// The plan, picked up and turned: the same cards on the same lines, each one as high as the number
// the project gives it (its REST endpoints, its files, its rows), with its object standing on it.
// It starts as the plan, seen from above, then tilts while the blocks rise. That is the only
// movement nobody asked for.

const THIN = 7; // a part with nothing to count
const TALL = 50; // the largest one
const STAND = 48; // the side of the square an object is made on (objects/kit.js)
// The view it settles in, in radians (a tilt of PI / 2 is from above). A wide drawing turns less,
// because turning it is what makes it small.
const restOf = ({ width, height }) => ({ turn: -THREE.MathUtils.clamp((height / width) * 0.34, 0.13, 0.24), tilt: 0.8 });
const FLAT = { turn: 0, tilt: Math.PI / 2 };
const RISE = 1.5; // seconds
const FOLD = 0.7;

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** The colours of this sheet, as they are now (they change with the evening). */
const useColors = (evening, sheet) =>
  useMemo(() => {
    const lines = Object.values(LINES).map(({ color }) => color);
    const colors = readColors(["sheet", "zone", "part", "part-ink", "chalk", "chalk-soft", "mark", "on-mark", "pencil-chalk", ...lines.map((c) => `line-${c}`)], { element: sheet.current ?? undefined });
    for (const color of lines) colors[color] = colors[`line-${color}`];
    return { ...colors, pencil: colors["pencil-chalk"], soft: colors["chalk-soft"] };
  }, [evening]);

export const heightOf = (part, measure, largest) => {
  const value = part.size?.[measure];
  return value ? THIN + (value / largest) * (TALL - THIN) : THIN;
};

/** The object of a part, painted, or in outline when the part was not built here. */
const Thing = ({ solids, box, hollow, line, colors, opacity }) => {
  const thing = useMemo(() => objectOf(solids), [solids]);
  useEffect(() => () => { thing.geometry.dispose(); thing.outline.dispose(); }, [thing]);
  const tile = tileOf(box);
  const size = (box.tall ? Math.min(112, tile.h - 40) : box.terminal ? 40 : 50) / STAND;
  return (
    <group position={[tile.x + tile.w / 2, 0.6, tile.y + tile.h / 2]} scale={size}>
      <mesh geometry={thing.geometry} raycast={() => null}>
        <meshBasicMaterial vertexColors={!hollow} color={hollow ? colors.zone : "#ffffff"} transparent={opacity < 1} opacity={opacity} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
      </mesh>
      <mesh geometry={thing.outline} raycast={() => null}>
        <meshBasicMaterial color={line} side={THREE.BackSide} transparent={opacity < 1} opacity={opacity} />
      </mesh>
      <Line points={thing.edges} segments color={line} lineWidth={box.tall ? 1.8 : 1.15} transparent opacity={opacity} raycast={() => null} />
    </group>
  );
};

const Block = ({ part, solids, tint, high, value, state, focused, colors, onPick, register }) => {
  const { box } = part;
  const { invalidate } = useThree();
  const [hover, setHover] = useState(false);
  const solid = useMemo(() => block(box.w, box.h), [part]);
  const on = state === "on";
  const doubt = part.status === "planned" || part.status === "unknown";
  const hollow = isHollow(part);
  const top = useMemo(() => topOf(part, colors, { on, hollow, tint }), [part, colors, on]);
  const front = useMemo(() => (value ? label(digits(value), on ? colors["on-mark"] : hollow ? colors.chalk : colors["part-ink"], 17, 640) : null), [value, colors, on]);
  useEffect(() => () => solid.geometry.dispose(), [solid]);
  useEffect(() => () => top.dispose(), [top]);
  useEffect(() => () => front?.map.dispose(), [front]);
  useEffect(() => {
    document.body.style.cursor = hover ? "pointer" : "";
    invalidate();
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover]);
  const opacity = state === "off" ? 0.16 : 1;
  const line = hollow && !on ? (doubt ? colors.pencil : colors.chalk) : OUTLINE;
  const edge = focused ? colors.mark : line;
  return (
    <group position={[box.x, 0, box.y]}>
      <group ref={(el) => register(part.id, "body", el, high)}>
        <mesh
          geometry={solid.geometry}
          onClick={(e) => {
            if (e.delta > 6) return; // the end of a drag, not a choice
            e.stopPropagation();
            onPick(part.id);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHover(true);
          }}
          onPointerOut={() => setHover(false)}
        >
          <meshBasicMaterial vertexColors side={THREE.DoubleSide} color={on ? colors.mark : hollow ? colors.zone : colors.part} transparent opacity={opacity} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
        </mesh>
        <Line points={solid.edges} segments color={edge} lineWidth={focused ? 3.6 : hover ? 2.6 : 1.25} transparent opacity={opacity} {...((part.outside || doubt) && !on && { dashed: true, dashSize: 4, gapSize: 3 })} />
      </group>
      <group ref={(el) => register(part.id, "top", el, high)}>
        <mesh position={[box.w / 2, 0.6, box.h / 2]} rotation-x={-Math.PI / 2} raycast={() => null}>
          <planeGeometry args={[box.w, box.h]} />
          <meshBasicMaterial map={top} transparent opacity={state === "off" ? 0.3 : 1} depthWrite={false} />
        </mesh>
        <group ref={(el) => register(part.id, "thing", el, high)}>
          <Thing solids={solids} box={box} hollow={hollow} line={line} colors={colors} opacity={opacity} />
        </group>
        {front && high > 30 && (
          <mesh position={[10 + front.w / 2, -front.h / 2 - 3, box.h + 0.6]} raycast={() => null}>
            <planeGeometry args={[front.w, front.h]} />
            <meshBasicMaterial map={front.map} transparent opacity={state === "off" ? 0.3 : 1} depthWrite={false} />
          </mesh>
        )}
      </group>
    </group>
  );
};

/** Lines painted on the floor. What is selected also shows, faintly, through the blocks. */
const Net = ({ line, lit, colors }) => {
  const { dash, wide, color } = LINES[line.type];
  const paintWith = line.status === "planned" || line.status === "unknown" ? colors.pencil : colors[color];
  const [normal, bright] = useMemo(() => {
    const on = (ids) => lit && ids.some((id) => lit.has(id));
    const width = (line.main ? 3 : 2) + (wide ? 0.8 : 0);
    const make = (test, extra) => {
      const routes = line.pieces.filter((p) => test(p.ids)).map((p) => p.points);
      if (!routes.length) return null;
      return paint({ routes, width: width + extra, dash, dots: test(line.ids) || !lit ? line.dots : [], dot: 3.6, heads: line.heads.filter((h) => test(h.ids)) });
    };
    return lit ? [make((ids) => !on(ids), 0), make(on, 1.4)] : [make(() => true, 0), null];
  }, [line, lit]);
  useEffect(() => () => { normal?.dispose(); bright?.dispose(); }, [normal, bright]);
  return (
    <>
      {normal && (
        <mesh geometry={normal} position-y={1} raycast={() => null}>
          <meshBasicMaterial color={paintWith} side={THREE.DoubleSide} transparent opacity={lit ? 0.14 : 1} depthWrite={false} />
        </mesh>
      )}
      {bright && (
        <>
          <mesh geometry={bright} position-y={1.4} raycast={() => null}>
            <meshBasicMaterial color={paintWith} side={THREE.DoubleSide} depthWrite={false} transparent />
          </mesh>
          <mesh geometry={bright} position-y={1.4} renderOrder={8} raycast={() => null}>
            <meshBasicMaterial color={paintWith} side={THREE.DoubleSide} depthTest={false} depthWrite={false} transparent opacity={0.3} />
          </mesh>
        </>
      )}
    </>
  );
};

const Zones = ({ zones, colors, parts, highOf, register }) => {
  const names = useMemo(() => zones.map((z) => label(z.label, colors.soft, 16)), [zones, colors]);
  useEffect(() => () => names.forEach((n) => n.map.dispose()), [names]);
  // A name rises with the block it stands behind, which would otherwise hide it
  const behind = (zone, name) =>
    parts
      .filter(({ box }) => box.x < zone.at.x + name.w && box.x + box.w > zone.at.x && box.y > zone.at.y - 2)
      .sort((a, b) => a.box.y - b.box.y)[0];
  return zones.map((zone, i) => (
    <group key={zone.id}>
      {zone.rects.map((r, k) => (
        <mesh key={k} position={[r.x + r.w / 2, 0, r.y + r.h / 2]} rotation-x={-Math.PI / 2} raycast={() => null}>
          <planeGeometry args={[r.w, r.h]} />
          <meshBasicMaterial color={colors.zone} />
        </mesh>
      ))}
      <group ref={(el) => register(`zone ${zone.id}`, "top", el, behind(zone, names[i]) ? highOf(behind(zone, names[i])) : 0.5)}>
        <mesh position={[zone.at.x + names[i].w / 2, 0, zone.at.y - 5]} rotation-x={-Math.PI / 2} raycast={() => null}>
          <planeGeometry args={[names[i].w, names[i].h]} />
          <meshBasicMaterial map={names[i].map} transparent depthWrite={false} />
        </mesh>
      </group>
    </group>
  ));
};

/** What travels, on the lines of the step being followed. */
const Packet = ({ points, colors }) => {
  const ref = useRef();
  const { lengths, total } = useMemo(() => {
    const lengths = [0];
    for (let i = 1; i < points.length; i++) lengths.push(lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    return { lengths, total: lengths[lengths.length - 1] };
  }, [points]);
  const time = useRef(0);
  useFrame((state, delta) => {
    if (calm()) return;
    time.current += Math.min(delta, 0.05);
    const at = (time.current * 420) % (total + 160); // a short wait at the end of each trip
    const d = Math.min(at, total);
    let i = lengths.findIndex((l) => l >= d);
    if (i < 1) i = 1;
    const t = (d - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1);
    ref.current.position.set(points[i - 1][0] + (points[i][0] - points[i - 1][0]) * t, 9, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * t);
    state.invalidate();
  });
  return (
    <mesh ref={ref} position={[points[points.length - 1][0], 9, points[points.length - 1][1]]} renderOrder={9} raycast={() => null}>
      <sphereGeometry args={[8, 20, 14]} />
      <meshBasicMaterial color={colors.mark} depthTest={false} transparent />
    </mesh>
  );
};

/** The camera: always the whole model in the window, whatever the angle, then the visitor's zoom. */
const Rig = ({ view, drawing, tallest, focus, bodies, folding, onFolded, onReady }) => {
  const { camera, size, invalidate } = useThree();
  const now = useRef({ turn: FLAT.turn, tilt: FLAT.tilt, zoom: 1, x: drawing.width / 2, z: drawing.height / 2, lay: 0, rise: 0, t: calm() ? 1 : 0, back: 0 });
  const frames = useRef(0);
  // For checking it in a window that is not painted (there, animations hardly run)
  if (import.meta.env.DEV) window.__model = { view: view.current, now: now.current, invalidate };
  useEffect(() => invalidate(), [folding, focus, size]);
  useFrame((_, delta) => {
    const s = now.current;
    const v = view.current;
    const dt = Math.min(delta, 0.05);
    let moving = false;
    // Once a first image is on the screen, the plan under it can go
    if (++frames.current === 2) onReady();
    if (frames.current < 3) moving = true;
    if (folding) {
      s.from ??= { turn: s.turn, tilt: s.tilt, zoom: s.zoom, x: s.x, z: s.z, lay: s.lay, rise: s.rise };
      s.back = Math.min(1, s.back + dt / FOLD);
      const k = ease(s.back);
      const to = { ...FLAT, zoom: 1, x: drawing.width / 2, z: drawing.height / 2, lay: 0, rise: 0 };
      for (const key of Object.keys(to)) s[key] = s.from[key] + (to[key] - s.from[key]) * k;
      if (s.back >= 1) return onFolded();
      moving = true;
    } else if (s.t < 1) {
      // The first frames are long ones: hold still, so that they do not eat the movement
      if (frames.current > 2) s.t = Math.min(1, s.t + dt / RISE);
      const k = ease(s.t);
      s.turn = FLAT.turn + (v.turn - FLAT.turn) * k;
      s.tilt = FLAT.tilt + (v.tilt - FLAT.tilt) * k;
      s.lay = k;
      s.rise = ease(Math.max(0, Math.min(1, (s.t - 0.25) / 0.75)));
      moving = true;
    } else {
      s.lay = s.rise = 1;
      const to = { turn: v.turn, tilt: v.tilt, zoom: v.zoom, x: v.zoom > 1.05 && focus ? focus[0] : drawing.width / 2, z: v.zoom > 1.05 && focus ? focus[1] : drawing.height / 2 };
      const k = calm() ? 1 : 1 - Math.exp(-dt * 11);
      for (const [key, goal] of Object.entries(to)) {
        const gap = goal - s[key];
        const near = Math.abs(gap) < (key === "x" || key === "z" ? 0.2 : 0.0004);
        s[key] = near ? goal : s[key] + gap * k;
        moving ||= !near;
      }
    }
    // The objects stand up first, the blocks grow under them
    const stood = Math.max(0.02, ease(Math.min(1, s.lay * 2.2)));
    for (const { body, top, thing, high } of Object.values(bodies.current)) {
      const y = Math.max(0.5, high * s.rise);
      if (body) body.scale.y = y;
      if (top) top.position.y = y;
      if (thing) thing.scale.y = stood;
    }

    const [sa, ca, se, ce] = [Math.sin(s.turn), Math.cos(s.turn), Math.sin(s.tilt), Math.cos(s.tilt)];
    const target = new THREE.Vector3(s.x, 0, s.z);
    camera.position.set(target.x + sa * ce * 3000, se * 3000, target.z + ca * ce * 3000);
    camera.up.set(-sa * se, ce, -ca * se);
    camera.lookAt(target);
    // Lying down it is as large as the plan; standing, as large as its angle allows
    const [hw, hh] = [drawing.width / 2 - 14, drawing.height / 2 - 14];
    const across = Math.abs(ca) * hw + Math.abs(sa) * hh;
    const down = (Math.abs(sa) * hw + Math.abs(ca) * hh) * se + (tallest * s.rise * ce) / 2;
    const fit = Math.min(size.width / (across * 2), size.height / (down * 2), 1.3);
    const plan = size.height / drawing.height;
    camera.zoom = (plan + (fit - plan) * s.lay) * s.zoom;
    camera.near = 100;
    camera.far = 7000;
    camera.updateProjectionMatrix();
    if (moving) invalidate();
  });
  return null;
};

const Stage = ({ viewer, solids, colors, view, folding, onFolded, onReady }) => {
  const { drawing, index, architecture, lit, shows, flow, step, pickPart, clear, at } = viewer;
  const { invalidate } = useThree();
  const measure = architecture.height.of;
  const largest = Math.max(...index.parts.map((p) => p.size?.[measure] ?? 0));
  const bodies = useRef({});
  const register = (id, what, el, high) => (bodies.current[id] = { ...bodies.current[id], [what]: el, high });
  const current = flow?.steps[step];
  const points = useMemo(() => (current ? pathOf(current, drawing) : null), [current]);
  const track = useMemo(() => (points ? smooth(points, 4) : null), [points]);
  const focus = useMemo(() => {
    if (!lit?.parts.size) return null;
    const on = [...lit.parts].filter(([, state]) => state === "on").map(([id]) => id);
    const boxes = (on.length ? on : [...lit.parts.keys()]).map((id) => index.part(id).box);
    const mean = (f) => boxes.reduce((sum, b) => sum + f(b), 0) / boxes.length;
    return [mean((b) => b.x + b.w / 2), mean((b) => b.y + b.h / 2)];
  }, [lit]);
  useEffect(() => invalidate());
  return (
    <>
      <Rig view={view} drawing={drawing} tallest={TALL + STAND} focus={focus} bodies={bodies} folding={folding} onFolded={onFolded} onReady={onReady} />
      {/* The floor: a click beside the parts lets go of the selection */}
      <mesh position={[drawing.width / 2, -1, drawing.height / 2]} rotation-x={-Math.PI / 2} onClick={(e) => e.delta <= 6 && clear()}>
        <planeGeometry args={[drawing.width * 3, drawing.height * 4]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <Zones zones={drawing.zones} colors={colors} parts={index.parts} highOf={(part) => heightOf(part, measure, largest)} register={register} />
      {drawing.lines
        .filter((line) => shows(line.type) || line.ids.some((id) => lit?.lines.has(id)))
        .map((line) => (
          <Net key={line.ids.join()} line={line} lit={lit?.lines ?? null} colors={colors} />
        ))}
      {index.parts.map((part) => (
        <Block
          key={part.id}
          part={part}
          solids={solids[part.id]}
          tint={drawing.objects[part.id].tile}
          value={part.size?.[measure]}
          high={heightOf(part, measure, largest)}
          state={lit ? lit.parts.get(part.id) ?? "off" : "rest"}
          focused={at === part.id}
          colors={colors}
          onPick={pickPart}
          register={register}
        />
      ))}
      {track && <Packet key={`${flow.id}-${step}`} points={track} colors={colors} />}
    </>
  );
};

const Control = ({ label: text, path, onClick }) => (
  <button type="button" onClick={onClick} aria-label={text} title={text}>
    <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  </button>
);

/** Lies over the plan, which stays there for the keyboard and for screen readers. */
export const Model = ({ viewer, loadSolids, folding, onFolded, onReady }) => {
  const { evening } = useLights();
  const colors = useColors(evening, viewer.sheetRef);
  const [solids, setSolids] = useState(null);
  const { drawing } = viewer;
  const rest = restOf(drawing);
  const view = useRef({ ...rest, zoom: 1 });
  const drag = useRef(null);
  const stage = useRef(null); // R3F's store, to ask for a frame from outside the canvas
  useEffect(() => {
    let left = false;
    Promise.all([loadSolids(), fontsReady()]).then(([loaded]) => left || setSolids(loaded)).catch(() => left || onFolded());
    return () => {
      left = true;
    };
  }, []);
  const move = (change) => {
    const v = view.current;
    Object.assign(v, change(v));
    v.tilt = THREE.MathUtils.clamp(v.tilt, 0.42, Math.PI / 2);
    v.turn = THREE.MathUtils.clamp(v.turn, -1.35, 1.35);
    v.zoom = THREE.MathUtils.clamp(v.zoom, 1, 3.4);
    stage.current?.invalidate();
  };
  return (
    <div
      className="model"
      onPointerDown={(e) => {
        if (e.button === 0) drag.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const [dx, dy] = [e.clientX - drag.current.x, e.clientY - drag.current.y];
        drag.current = { x: e.clientX, y: e.clientY };
        move((v) => ({ turn: v.turn - dx * 0.0055, tilt: v.tilt + (e.pointerType === "touch" ? 0 : dy * 0.0045) }));
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerLeave={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
    >
      {solids && (
        <Canvas
          orthographic
          flat
          frameloop="demand"
          dpr={[1, 2]}
          gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
          onCreated={(state) => (stage.current = state)}
          aria-hidden="true"
        >
          <Stage viewer={viewer} solids={solids} colors={colors} view={view} folding={folding} onFolded={onFolded} onReady={onReady} />
        </Canvas>
      )}
      <div className="model-controls" role="group" aria-label={t("Move the model")}>
        <Control label={t("Turn to the left")} path="M7 4 3 8l4 4M3 8h9a5 5 0 0 1 0 10h-2" onClick={() => move((v) => ({ turn: v.turn + 0.35 }))} />
        <Control label={t("Turn to the right")} path="m13 4 4 4-4 4M17 8H8a5 5 0 0 0 0 10h2" onClick={() => move((v) => ({ turn: v.turn - 0.35 }))} />
        <Control label={t("Closer")} path="M10 4v12M4 10h12" onClick={() => move((v) => ({ zoom: v.zoom * 1.35 }))} />
        <Control label={t("Farther")} path="M4 10h12" onClick={() => move((v) => ({ zoom: v.zoom / 1.35 }))} />
        <Control label={t("Back to the first view")} path="M4 4h4M4 4v4M16 4h-4M16 4v4M4 16h4M4 16v-4M16 16h-4M16 16v-4" onClick={() => move(() => ({ ...rest, zoom: 1 }))} />
      </div>
    </div>
  );
};
