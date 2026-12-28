import { asset } from "../lib/asset";

// The files the room is made of (scripts/shrink makes the heavy ones light), in one place: the room
// and the avatar load them from here, and the page asks for them before the 3D engine is even there.

const model = (name) => asset(`models/${name}`);
const texture = (name) => asset(`textures/${name}`);

export const MODELS = [
  "roomModel.glb",
  "topChairModel.glb",
  "pcScreenModel.glb",
  "macScreenModel.glb",
  "coffeeSteamModel.glb",
  "elgatoLightModel.glb",
  "googleHomeLedsModel.glb",
  "loupedeckButtonsModel.glb",
].map(model);
export const AVATAR = model("avatar1.glb");
export const TYPING = asset("animations/typing.json");
export const LED_MASK = texture("googleHomeLedMask.png");
// The models are compressed with Draco. Its decoder is served with the site (public/draco, copied
// from three/examples/js/libs/draco/gltf), not fetched from Google at each visit.
export const DRACO = asset("draco/");

/** What the room is painted with: its light by day, its light in the evening, where the lamps fall */
export const PAINT = { day: texture("bakedDay.webp"), night: texture("bakedNight.webp"), lamps: texture("lightMap.webp") };
/** What it needs of that to be shown in the light of the moment. The rest comes once it is there. */
export const firstPaint = (evening) => (evening ? ["night", "lamps"] : ["day"]);

/**
 * Downloads what the room needs while the 3D engine is on its way, which then finds it in the
 * browser's cache. Says how much of it is there, from 0 to 1.
 */
export const fetchRoom = (evening, onProgress) => {
  const files = [
    ...MODELS,
    AVATAR,
    TYPING,
    LED_MASK,
    `${DRACO}draco_wasm_wrapper.js`,
    `${DRACO}draco_decoder.wasm`,
    ...firstPaint(evening).map((name) => PAINT[name]),
  ];
  let there = 0;
  for (const file of files)
    fetch(file, { priority: "low" })
      .then((answer) => answer.arrayBuffer())
      .catch(() => {}) // the room asks for it again, and says so if it cannot be had
      .finally(() => onProgress(++there / files.length));
};
