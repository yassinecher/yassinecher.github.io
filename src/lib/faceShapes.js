import * as THREE from "three";

// The avatar came with two face shapes, a smile and an open mouth. This adds the ones that make a
// face look alive (blinking, brows up, brows down) by moving the head mesh's own vertices: the
// lids close over the eyeball, the skin around the brows slides. Everything is worked out in the
// head bone's space, where the face looks along +z with +y up.

const smoothstep = (edge0, edge1, x) => THREE.MathUtils.smoothstep(x, edge0, edge1);
const gauss = (x, y, sx, sy) => Math.exp(-(x * x) / (2 * sx * sx) - (y * y) / (2 * sy * sy));

const toHead = (mesh) => {
  const index = mesh.skeleton.bones.findIndex((bone) => bone.name === "Head");
  return mesh.skeleton.boneInverses[index].clone().multiply(mesh.bindMatrix);
};
const pointsIn = (mesh, matrix) => {
  const position = mesh.geometry.attributes.position;
  return Array.from({ length: position.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(matrix));
};

// Centre and radius of an eyeball (its mesh is only the front shell)
const eyeball = (mesh) => {
  const box = new THREE.Box3().setFromPoints(pointsIn(mesh, toHead(mesh)));
  const radius = (box.max.x - box.min.x) / 2;
  return { x: (box.min.x + box.max.x) / 2, y: (box.min.y + box.max.y) / 2, z: box.max.z - radius, radius };
};

// Least-squares cubic through [x, y] samples, fitted again without the stragglers
const fitCurve = (samples, tolerance) => {
  const solve = (points) => {
    const n = 4;
    const m = Array.from({ length: n }, () => new Array(n + 1).fill(0));
    for (const [x, y] of points)
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) m[r][c] += x ** (r + c);
        m[r][n] += y * x ** r;
      }
    for (let i = 0; i < n; i++) {
      let pivot = i;
      for (let r = i + 1; r < n; r++) if (Math.abs(m[r][i]) > Math.abs(m[pivot][i])) pivot = r;
      [m[i], m[pivot]] = [m[pivot], m[i]];
      for (let r = 0; r < n; r++) {
        if (r === i) continue;
        const f = m[r][i] / m[i][i];
        for (let c = i; c <= n; c++) m[r][c] -= f * m[i][c];
      }
    }
    const k = m.map((row, i) => row[n] / row[i]);
    return (x) => k[0] + k[1] * x + k[2] * x * x + k[3] * x ** 3;
  };
  let points = samples;
  let curve = solve(points);
  for (let pass = 0; pass < 3; pass++) {
    points = points.filter(([x, y]) => Math.abs(curve(x) - y) < tolerance);
    if (points.length < 6) break;
    curve = solve(points);
  }
  return curve;
};

// The opening between the lids: its upper and lower edge as smooth curves across the eye, in eyeball
// radii. The edges are where the skin first stops covering the eyeball, sampled in narrow strips.
const STRIPS = 15;
const opening = (points, eye) => {
  const upper = new Map();
  const lower = new Map();
  for (const p of points) {
    const x = (p.x - eye.x) / eye.radius;
    const y = (p.y - eye.y) / eye.radius;
    const inside = 1 - x * x - y * y;
    if (inside < 0.05 || (p.z - eye.z) / eye.radius < Math.sqrt(inside) * 0.96) continue; // the socket behind the lids
    const strip = Math.round(((x + 1) / 2) * STRIPS);
    if (y > 0 && !(upper.get(strip)?.[1] < y)) upper.set(strip, [x, y]);
    if (y < 0 && !(lower.get(strip)?.[1] > y)) lower.set(strip, [x, y]);
  }
  const [u, l] = [upper, lower].map((edge) => fitCurve([...edge.values()], 0.12));
  return (x) => [u(x / eye.radius) * eye.radius, l(x / eye.radius) * eye.radius];
};

export const FACE_SHAPES = ["blink", "browUp", "browDown"];

// Adds the shapes to the head mesh (once per loaded model)
export const addFaceShapes = ({ Wolf3D_Head: head, Wolf3D_Teeth: teeth, EyeLeft, EyeRight }) => {
  if (!head?.morphTargetDictionary || head.morphTargetDictionary.blink !== undefined) return;
  const matrix = toHead(head);
  const back = new THREE.Matrix3().setFromMatrix4(matrix).invert();
  const points = pointsIn(head, matrix);
  const eyes = [EyeLeft, EyeRight].map(eyeball).map((eye) => ({ ...eye, edges: opening(points, eye) }));
  const R = eyes[0].radius;

  const shapes = {
    blink(p, d) {
      for (const eye of eyes) {
        const x = p.x - eye.x;
        const y = p.y - eye.y;
        if (Math.abs(x) > R * 1.05 || Math.abs(y) > R * 1.5 || p.z < eye.z) continue;
        const [u, l] = eye.edges(THREE.MathUtils.clamp(x, -R * 0.85, R * 0.85));
        const gap = Math.max(0, u - l);
        const side = 1 - smoothstep(0.78, 1.05, Math.abs(x) / R);
        // Both lids travel to the line where they meet, the upper one most of the way. The skin
        // above and below gives way over a stretch long enough that it never folds over itself.
        const meet = l + gap * 0.3;
        const past = gap * 0.12; // (the upper lid overlaps the lower a little, so nothing shows through)
        let to = y;
        if (y >= (u + l) / 2) to = y - (u - meet + past) * (1 - smoothstep(u, u + R * 0.72, y)) * side;
        else to = y + (meet - l) * (1 - smoothstep(0, R * 0.5, l - y)) * side;
        d.y = to - y;
        // and slides over the eyeball instead of cutting through it
        const ball = eye.radius ** 2 - x * x - to * to;
        if (ball > 0) {
          const surface = eye.z + Math.sqrt(ball) + R * 0.05;
          const lid = Math.min(1, Math.abs(d.y) / (R * 0.12));
          if (p.z < surface) d.z = (surface - p.z) * lid;
        }
      }
    },
    browUp(p, d) {
      for (const eye of eyes) d.y += R * 0.42 * gauss(p.x - eye.x, p.y - (eye.y + R * 1.25), R * 1.0, R * 0.55);
      if (p.z < eyes[0].z) d.set(0, 0, 0);
    },
    browDown(p, d) {
      // The inner ends come down and in, the way a frown does
      for (const eye of eyes) {
        const inward = -Math.sign(eye.x);
        const w = gauss(p.x - (eye.x + inward * R * 0.55), p.y - (eye.y + R * 1.2), R * 0.7, R * 0.5);
        d.y -= R * 0.34 * w;
        d.x += inward * R * 0.14 * w;
      }
      if (p.z < eyes[0].z) d.set(0, 0, 0);
    },
  };

  const { morphAttributes } = head.geometry;
  const d = new THREE.Vector3();
  for (const name of FACE_SHAPES) {
    const out = new Float32Array(points.length * 3);
    points.forEach((p, i) => {
      shapes[name](p, d.set(0, 0, 0));
      d.applyMatrix3(back).toArray(out, i * 3);
    });
    const attribute = new THREE.BufferAttribute(out, 3);
    attribute.name = name;
    head.morphTargetDictionary[name] = morphAttributes.position.length;
    head.morphTargetInfluences.push(0);
    morphAttributes.position.push(attribute);
    morphAttributes.normal?.push(new THREE.BufferAttribute(new Float32Array(points.length * 3), 3));
  }

  // His eyes and his teeth get as many shapes as his face, empty ones: they then run the same shader
  // program (scene/avatarLook.js says why that counts)
  for (const part of [EyeLeft, EyeRight, teeth]) {
    const { position, normal } = part.geometry.morphAttributes;
    const nothing = new THREE.BufferAttribute(new Float32Array(part.geometry.attributes.position.count * 3), 3);
    while (position.length < morphAttributes.position.length) {
      position.push(nothing);
      normal.push(nothing);
      part.morphTargetInfluences.push(0);
    }
  }
};
