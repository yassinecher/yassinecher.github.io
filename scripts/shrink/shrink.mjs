// The room, the avatar and the fonts are served as light copies. This makes them from the originals
// (see README.md):   cd scripts/shrink && npm install && npm start
//
// What a visitor downloads before the room can be shown went from 3.4 MB to about 1.1 MB, with
// nothing to see: shapes stay within 0.005 % of their size, and what is left out was never used.

import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, EXTTextureWebP } from "@gltf-transform/extensions";
import { draco, prune } from "@gltf-transform/functions";
import draco3d from "draco3dgltf";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import sharp from "sharp";
import subsetFont from "subset-font";

const here = dirname(fileURLToPath(import.meta.url));
const [from = join(here, "originals"), site = resolve(here, "../..")] = process.argv.slice(2);

const save = (name, data, file, before) => {
  writeFileSync(join(site, file), data);
  const kB = (bytes) => `${Math.round(bytes / 1000)} kB`;
  console.log(`${name}: ${kB(before)} to ${kB(data.length)}, ${kB(Math.min(data.length, gzipSync(data).length))} on the line`);
};

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  "draco3d.decoder": await draco3d.createDecoderModule(),
  "draco3d.encoder": await draco3d.createEncoderModule(),
});

// The room came with three sets of picture coordinates. The baked light uses the first one.
{
  const file = readFileSync(join(from, "roomModel.glb"));
  const doc = await io.readBinary(new Uint8Array(file));
  for (const mesh of doc.getRoot().listMeshes())
    for (const part of mesh.listPrimitives()) for (const name of ["TEXCOORD_1", "TEXCOORD_2"]) part.setAttribute(name, null);
  await doc.transform(prune({ keepAttributes: true }), draco({ encodeSpeed: 0, quantizePosition: 14, quantizeTexcoord: 13 }));
  save("The room", await io.writeBinary(doc), "public/models/roomModel.glb", file.length);
}

// The avatar: no glasses (he does not wear them), one roughness for his shirt and one for his shoes
// instead of a picture that hardly varies (scene/avatarLook.js), WebP pictures, compressed shapes.
// What the face moves by is rounded to a fifteenth of a millimetre: finer than that is noise, and
// noise does not compress.
{
  const file = readFileSync(join(from, "avatar1.glb"));
  const doc = await io.readBinary(new Uint8Array(file));
  const root = doc.getRoot();
  for (const node of root.listNodes()) if (node.getName() === "Wolf3D_Glasses") node.dispose();
  for (const mesh of root.listMeshes()) if (mesh.getName() === "Wolf3D_Glasses") mesh.dispose();
  for (const material of root.listMaterials()) material.setMetallicRoughnessTexture(null);
  for (const mesh of root.listMeshes())
    for (const target of mesh.listPrimitives().flatMap((part) => part.listTargets()))
      for (const name of target.listSemantics()) {
        const values = target.getAttribute(name);
        const step = name === "POSITION" ? 1 / 16384 : 1 / 256;
        values.setArray(Float32Array.from(values.getArray(), (v) => Math.round(v / step) * step));
      }
  await doc.transform(prune({ keepAttributes: true, keepLeaves: true, keepSolidTextures: true }));
  for (const picture of root.listTextures()) {
    const [material] = root.listMaterials().filter((m) => [m.getBaseColorTexture(), m.getNormalTexture()].includes(picture));
    // half the size for what is never seen from close by: teeth, shoes, the grain of the hair
    const small = /Teeth|Footwear|Hair/.test(material.getName());
    const side = small ? 256 : picture.getSize()[0];
    const data = await sharp(picture.getImage()).resize(side, side).webp({ quality: 88, smartSubsample: true, effort: 6 }).toBuffer();
    if (data.length < picture.getImage().length) picture.setImage(new Uint8Array(data)).setMimeType("image/webp");
  }
  doc.createExtension(EXTTextureWebP).setRequired(true);
  await doc.transform(draco({ encodeSpeed: 0, quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12, quantizeGeneric: 12 }));
  save("The avatar", await io.writeBinary(doc), "public/models/avatar1.glb", file.length);
}

// The light of the room, by day and by night, and where the lamps fall
for (const name of ["bakedDay", "bakedNight", "lightMap"]) {
  const file = readFileSync(join(from, `${name}.jpg`));
  save(name, await sharp(file).webp({ quality: 80, effort: 6 }).toBuffer(), `public/textures/${name}.webp`, file.length);
}

// The typing clip: his legs do not move (Avatar.jsx holds them still) and his fingers are moved by
// the code, so one frame of those is enough, the calm one at four seconds
{
  const file = readFileSync(join(from, "typing.json"));
  const clip = JSON.parse(file);
  const still = /^(Hips|(Left|Right)(UpLeg|Leg|Foot|ToeBase)|(Left|Right)Hand(Thumb|Index|Middle|Ring|Pinky)\d)\./;
  const frame = 4 * clip.fps;
  clip.tracks = clip.tracks.map((track) => {
    if (track.k || !still.test(track.n)) return track;
    const size = track.t === "q" ? 4 : 3;
    return { ...track, k: 1, v: track.v.slice(frame * size, (frame + 1) * size) };
  });
  save("The typing", Buffer.from(JSON.stringify(clip)), "public/animations/typing.json", file.length);
}

// The fonts: the letters of English and French, the widths and weights the design uses, and none of
// the alternate shapes. The widest is in the titles (design-system/base.css), the narrowest in the
// boxes of the drawings (architecture-renderer/labels.js).
{
  const letters = (first, last) => Array.from({ length: last - first + 1 }, (_, i) => String.fromCodePoint(first + i)).join("");
  const text = `${letters(0x20, 0x7e)}${letters(0xa0, 0xff)}ŒœŸ‘’‚“”„–—…•‹›€™−←↑→↓≈≤≥`;
  const options = { targetFormat: "woff2", keepFeatures: ["kern", "liga", "ccmp", "rvrn", "mark", "tnum"], noHinting: true };
  for (const [name, source, variationAxes] of [
    ["archivo", "@fontsource-variable/archivo/files/archivo-latin-wdth-normal", { wdth: { min: 62, max: 118 }, wght: { min: 400, max: 700 } }],
    ["literata", "@fontsource-variable/literata/files/literata-latin-wght-normal", { wght: { min: 400, max: 700 } }],
    ["literata-italic", "@fontsource-variable/literata/files/literata-latin-wght-italic", { wght: 400 }],
    ["iosevka", "@fontsource/iosevka/files/iosevka-latin-400-normal"],
  ]) {
    const file = readFileSync(join(here, "node_modules", `${source}.woff2`));
    save(name, await subsetFont(file, text, { ...options, variationAxes }), `src/design-system/fonts/${name}.woff2`, file.length);
  }
}
