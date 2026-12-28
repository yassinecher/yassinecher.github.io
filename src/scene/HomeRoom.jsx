import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useLayoutEffect, useRef, useState } from "react";
import { AvatarTracker, FrameDriver, Scene } from "./Scene";

// The room of the home page, with everything that needs the 3D engine. It is downloaded after the
// text (pages/Home.jsx), so nobody waits for it to start reading.

const sharp = () => Math.min(1.5, window.devicePixelRatio);

// What two things have to have in common to be drawn by the same shader program, more or less
const kind = ({ material: m, isSkinnedMesh, geometry }) =>
  [m.type, !!m.map, !!m.normalMap, !!m.alphaMap, m.transparent, m.toneMapped, !!isSkinnedMesh, geometry.morphAttributes.position?.length ?? 0].join();

// A shader program is compiled the first time something is drawn with it, and the page cannot move
// meanwhile. All at once that was a freeze of more than a second. So each kind of thing is drawn a
// frame after the other, while nobody sees it, and the room appears once it is complete.
const DrawnOnce = ({ onDrawn }) => {
  const scene = useThree((state) => state.scene);
  const waiting = useRef([]);
  useLayoutEffect(() => {
    const kinds = new Map();
    scene.traverse((object) => {
      if (!object.material || Array.isArray(object.material)) return;
      object.layers.disable(0);
      const key = kind(object);
      kinds.set(key, [...(kinds.get(key) ?? []), object]);
    });
    waiting.current = [...kinds.values()];
    return () => waiting.current.flat().forEach((object) => object.layers.enable(0));
  }, [scene]);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    const next = waiting.current.shift();
    if (next) for (const object of next) object.layers.enable(0);
    else {
      done.current = true;
      onDrawn();
    }
  });
  return null;
};

export default function HomeRoom({ onDrawn, activityRef, ...scene }) {
  const [dpr, setDpr] = useState(sharp);
  const [shown, setShown] = useState(false);
  const show = () => {
    setShown(true);
    onDrawn();
  };
  const { attentionRef, coffeeRef, panelRef, progressRef } = scene;
  return (
    <Canvas
      camera={{ fov: 20, near: 0.1, far: 150, position: [-18.9, 15.6, 18.9] }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      dpr={dpr}
      shadows="percentage"
      frameloop="demand"
    >
      <FrameDriver activityRef={activityRef} coffeeRef={coffeeRef} attentionRef={attentionRef} />
      {/* Drop the pixel ratio on machines that can't keep up, raise it back when they can */}
      {shown && <PerformanceMonitor bounds={() => [24, 55]} onDecline={() => setDpr(1)} onIncline={() => setDpr(sharp())} />}
      <Suspense fallback={null}>
        <Scene {...scene} />
        <AvatarTracker noteId="avatar-note" moodId="avatar-mood" visibleRef={progressRef} panelRef={panelRef} />
        <DrawnOnce onDrawn={show} />
      </Suspense>
    </Canvas>
  );
}
