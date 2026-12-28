import * as THREE from "three";
import { surface } from "./surface";

// His coffee mug: glazed ceramic, warm inside, with coffee in it. Built here instead of using the
// baked one (black, on a dark desk) so you can see him drink from it. Its base is at the origin and
// the handle points along `handle`. It is sized to his hand (0.27 across the knuckles): a mug is a little
// taller than a hand is wide, and three fingers fit through its handle. Avatar's grip relies on it.
// `bar`: how far the handle's upright stands from the axis; `grip`: the height of its middle.
export const MUG_SIZE = { radius: 0.14, height: 0.335, bar: 0.255, grip: 0.18 };

const print = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 332;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#f4ead9";
  ctx.fillRect(0, 0, 1024, 332);
  ctx.fillStyle = "#e2502c";
  ctx.fillRect(0, 296, 1024, 36);
  ctx.font = '700 128px "JetBrains Mono", Consolas, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // on both sides of the handle, so it reads from wherever you look
  for (const x of [256, 768]) {
    ctx.fillStyle = "#1c1a17";
    ctx.fillText("</>", x, 158);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.encoding = THREE.sRGBEncoding;
  map.anisotropy = 4;
  return map;
};

export const createMug = (handle) => {
  const { radius, height, bar, grip } = MUG_SIZE;
  const v = (x, y) => new THREE.Vector2(x, y);
  const foot = [v(0, 0), v(radius * 0.8, 0), v(radius * 0.93, 0.008), v(radius, 0.03)];
  const lip = [v(radius, height - 0.006), v(radius - 0.003, height - 0.001), v(radius - 0.006, height)];
  const inside = [v(radius - 0.006, height), v(radius - 0.014, height - 0.006), v(radius - 0.016, height * 0.5), v(radius - 0.018, 0.04), v(0, 0.03)];
  const glaze = surface({ map: print(), roughness: 0.38 });
  const lining = surface({ color: "#d9532f", roughness: 0.45 });
  const plain = surface({ color: "#f4ead9", roughness: 0.38 });
  const coffee = surface({ color: "#2b150b", roughness: 0.18 });

  const loop = new THREE.CatmullRomCurve3(
    [
      [radius - 0.01, grip + 0.115],
      [radius + 0.05, grip + 0.125],
      [bar - 0.014, grip + 0.098],
      [bar, grip + 0.045],
      [bar, grip - 0.045],
      [bar - 0.014, grip - 0.098],
      [radius + 0.05, grip - 0.125],
      [radius - 0.01, grip - 0.115],
    ].map(([x, y]) => new THREE.Vector3(x, y, 0))
  );
  const drink = new THREE.Mesh(new THREE.CircleGeometry(radius - 0.015, 32).rotateX(-Math.PI / 2), coffee);
  drink.position.y = height * 0.8;
  const body = new THREE.Group();
  body.add(
    // (the wall starts along +z; a quarter turn puts its seam, and the handle over it, along +x)
    new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height - 0.036, 48, 1, true).rotateY(Math.PI / 2).translate(0, 0.03 + (height - 0.036) / 2, 0), glaze),
    new THREE.Mesh(new THREE.LatheGeometry(foot, 48), plain),
    new THREE.Mesh(new THREE.LatheGeometry(lip, 48), plain),
    new THREE.Mesh(new THREE.LatheGeometry(inside, 48), lining),
    new THREE.Mesh(new THREE.TubeGeometry(loop, 48, 0.018, 12), plain),
    drink
  );
  body.traverse((child) => {
    if (child.isMesh) child.castShadow = child.receiveShadow = true;
  });
  body.rotation.y = -Math.atan2(handle.z, handle.x);
  return body;
};
