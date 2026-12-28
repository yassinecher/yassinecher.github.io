import * as THREE from "three";
import { surface } from "./surface";

// How the avatar's surfaces take the light. The room is a soft bake, so nothing on him is glossy;
// what makes skin, hair and cloth read as themselves is how they catch light at their edges.

// Follows the day/night lights (AvatarLights in Scene): the edge light is the sky by day, the
// monitor and the TV by night.
export const edgeLight = { color: { value: new THREE.Color("#ffe6cc") }, strength: { value: 1 } };

// Adds light along the silhouette, tinted by the surface; hair also gets a soft band of shine that
// runs across the strands. `behind` draws a surface as if it were that much further away, so the
// cloth lying on it always wins (trousers under the shirt).
//
// The numbers are uniforms and not written into the shader: every surface of him then runs the same
// program. Compiling one freezes the page for a few tenths of a second, so he has two (the face
// moves) and not eight.
const withEdge = (material, { tint = "#000000", power = 1, strength = 0, band = 0, behind = 0 }) => {
  const uniforms = {
    uEdgeColor: edgeLight.color,
    uEdgeStrength: edgeLight.strength,
    uTint: { value: new THREE.Color(tint) },
    uEdge: { value: new THREE.Vector3(power, strength, band) },
    uBehind: { value: behind },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nuniform float uBehind;").replace(
      "#include <project_vertex>",
      `#include <project_vertex>
      vec4 pushed = projectionMatrix * vec4( mvPosition.xy, mvPosition.z - uBehind, 1.0 );
      gl_Position.z = pushed.z / pushed.w * gl_Position.w;`
    );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uEdgeColor;\nuniform float uEdgeStrength;\nuniform vec3 uTint;\nuniform vec3 uEdge;")
      .replace(
        "#include <output_fragment>",
        `{
          vec3 toEye = normalize( vViewPosition );
          float facing = saturate( dot( normal, toEye ) );
          float edge = pow( 1.0 - facing, uEdge.x ) * uEdge.y;
          // from above and the sides, not from underneath
          float above = 0.55 + 0.45 * normalize( normal ).y;
          float shine = pow( saturate( 1.0 - abs( normal.y - 0.62 ) * 2.6 ), 3.0 ) * facing * uEdge.z;
          outgoingLight += uTint * uEdgeColor * ( edge * above + shine ) * uEdgeStrength;
        }
        #include <output_fragment>`
      );
  };
  material.customProgramCacheKey = () => "edge";
};

const LOOKS = {
  Wolf3D_Skin: { roughness: 0.62, edge: { tint: "#ff8a62", power: 2.6, strength: 0.34 } },
  Wolf3D_Body: { roughness: 0.62, edge: { tint: "#ff8a62", power: 2.6, strength: 0.3 } },
  Wolf3D_Hair: { roughness: 0.78, color: "#f0d2b8", normal: 1.1, edge: { tint: "#7a4a30", power: 2.2, strength: 0.42, band: 0.34 } },
  Wolf3D_Outfit_Top: { roughness: 0.83, color: "#ffffff", normal: 1.3, edge: { tint: "#5aa2b8", power: 2.4, strength: 0.3 } },
  Wolf3D_Outfit_Bottom: { roughness: 1, normal: 1.2, edge: { tint: "#d8bd8c", power: 2.6, strength: 0.18, behind: 0.09 } },
  Wolf3D_Outfit_Footwear: { roughness: 0.69, edge: { tint: "#8fb6c8", power: 2.6, strength: 0.16 } },
  Wolf3D_Eye: { roughness: 0.16 },
  Wolf3D_Teeth: { roughness: 0.5 },
};

/** To be called before he is drawn: a change of shader afterwards compiles everything again. */
export const dressAvatar = (materials) => {
  for (const material of Object.values(materials)) {
    const look = LOOKS[material.name];
    if (!look) continue;
    material.metalness = 0;
    material.envMapIntensity = 0;
    material.roughness = look.roughness;
    if (material.name === "Wolf3D_Teeth") material.side = THREE.FrontSide; // like the rest of his face
    if (look.color) material.color.set(look.color);
    if (look.normal) material.normalScale.set(look.normal, look.normal);
    withEdge(material, look.edge ?? {});
    if (material.map) material.map.anisotropy = 8;
  }
};

// The hair is cut into hard-edged chips: every vertex split from its neighbours. Averaging the
// normals of the vertices that share a spot turns the chips back into locks.
export const smoothHair = (geometry) => {
  if (geometry.userData.smoothed) return;
  geometry.userData.smoothed = true;
  const { position, normal } = geometry.attributes;
  const spots = new Map();
  const key = (i) => [position.getX(i), position.getY(i), position.getZ(i)].map((v) => Math.round(v * 2000)).join();
  const n = new THREE.Vector3();
  const face = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const { index } = geometry;
  for (let t = 0; t < index.count; t += 3) {
    const corners = [0, 1, 2].map((k) => index.getX(t + k));
    corners.forEach((i, k) => face[k].fromBufferAttribute(position, i));
    // (the cross product's length weighs each triangle by its area)
    const area = face[1].sub(face[0]).cross(face[2].sub(face[0])).clone();
    for (const i of corners) {
      const spot = key(i);
      if (!spots.has(spot)) spots.set(spot, new THREE.Vector3());
      spots.get(spot).add(area);
    }
  }
  for (let i = 0; i < position.count; i++) {
    const average = spots.get(key(i));
    if (!average?.lengthSq()) continue;
    n.fromBufferAttribute(normal, i).lerp(average.clone().normalize(), 0.8).normalize();
    normal.setXYZ(i, n.x, n.y, n.z);
  }
  normal.needsUpdate = true;
};

// Sitting down, the trousers push through the hem of the shirt: the part of the shirt that hangs
// over the hips stands off the body a little more, and the waistband under it sits a little closer.
export const easeCloth = (mesh, bones, amount) => {
  const { geometry, skeleton } = mesh;
  if (geometry.userData.eased) return;
  geometry.userData.eased = true;
  const { position, normal, skinIndex, skinWeight } = geometry.attributes;
  const hips = new Set(skeleton.bones.flatMap((bone, i) => (bones.test(bone.name) ? [i] : [])));
  const get = ["getX", "getY", "getZ", "getW"];
  for (let i = 0; i < position.count; i++) {
    let weight = 0;
    for (const axis of get) if (hips.has(skinIndex[axis](i))) weight += skinWeight[axis](i);
    if (!weight) continue;
    const out = amount * Math.min(1, weight * 1.4);
    position.setXYZ(i, position.getX(i) + normal.getX(i) * out, position.getY(i) + normal.getY(i) * out, position.getZ(i) + normal.getZ(i) * out);
  }
  position.needsUpdate = true;
};

// A watch for his left wrist: a strap round the forearm and a small lit face. Built like the hand
// bone (fingers +y, back of the hand -z); Avatar.jsx keeps it just above the wrist.
export const createWatch = () => {
  const watch = new THREE.Group();
  const strap = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.055, 28, 1, true), surface({ color: "#1d1b1a", roughness: 0.7 }));
  strap.scale.set(0.096, 1, 0.082);
  const metal = surface({ color: "#8d8883", roughness: 0.35 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.094, 0.024), metal);
  body.position.z = -0.084;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.072, 0.078), new THREE.MeshBasicMaterial({ color: "#ff8a5c" }));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.077, 0.083), surface({ color: "#0c0d10", roughness: 0.2 }));
  glass.position.z = -0.0965;
  face.position.z = -0.097;
  face.scale.set(0.5, 0.1, 1);
  for (const mesh of [face, glass]) mesh.rotation.y = Math.PI;
  watch.add(strap, body, glass, face);
  watch.traverse((child) => (child.castShadow = child.receiveShadow = child.isMesh && child !== face));
  return watch;
};
