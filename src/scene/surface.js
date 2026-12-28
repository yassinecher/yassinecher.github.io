import * as THREE from "three";

// The surface of the small things built in code: his mug and his watch. One of them has a picture
// (what is printed on the mug); the others get a white dot for theirs, so that they all run the same
// shader program. Each program freezes the page for a few tenths of a second when it is compiled.
const dot = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
dot.encoding = THREE.sRGBEncoding;
dot.needsUpdate = true;

export const surface = (options) => new THREE.MeshStandardMaterial({ map: dot, ...options });
