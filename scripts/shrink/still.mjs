// Takes the pictures that stand in the place of the room until the room itself is there
// (src/pages/home.css). The site has to be running (npm run dev), then:
//
//   cd scripts/shrink && npm install && npm run still
//
// They are taken from where the camera is at the start (the first stops in src/scene/Scene.jsx), so
// that the room comes to life exactly where its picture was. Take them again when either changes.
// The last one is og.jpg, the picture that shows when somebody shares the address.

import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import sharp from "sharp";

const here = dirname(fileURLToPath(import.meta.url));
const [address = "http://localhost:5173", folder = resolve(here, "../../public")] = process.argv.slice(2);

// For a window of this size, a picture as high as the room's place and `ratio` times as wide
const SHOTS = [
  { name: "", window: [1900, 1000], ratio: 1.08, height: 1040, quality: 72 },
  { name: "Phone", window: [1000, 1500], ratio: 1.12, height: 760, quality: 72 },
];
const MARGIN = 24; // as in Scene.jsx
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

const browser = await puppeteer.launch({ channel: "chrome", args: ["--enable-gpu", "--ignore-gpu-blocklist", "--hide-scrollbars"] });
/** The home page in a window of this size, with the room in it. */
const open = async (width, height, light) => {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 2 });
  await page.evaluateOnNewDocument((choice) => sessionStorage.setItem("lights", choice), light);
  await page.goto(address, { waitUntil: "load" });
  await page.waitForSelector('.room-canvas[data-ready="true"]', { timeout: 60000 });
  return page;
};

for (const { name, window: [width, height], ratio, height: tall, quality } of SHOTS)
  for (const light of ["day", "night"]) {
    const page = await open(width, height, light);
    // Only the room, on nothing at all. The dust is left out: it would stand still.
    await page.addStyleTag({ content: "html, body, .home, .room { background: none !important } .site-nav, .home main, .home-ground, .room-still, .room-hint, .room-loader, .contact-band, .site-footer, #avatar-note, #avatar-mood, #room-tip { visibility: hidden !important } .room { box-shadow: none !important } .room-canvas { transition: none !important }" });
    await page.evaluate(() => window.__three?.scene.traverse((object) => object.isPoints && (object.visible = false)));
    await wait(2500);
    const clip = await page.evaluate(
      (margin, ratio) => {
        const room = document.querySelector(".room").getBoundingClientRect();
        const from = innerWidth >= 1024 ? document.querySelector(".home-column").getBoundingClientRect().right : -margin;
        const middle = (from + margin + room.width - (from < 0 ? 0 : margin)) / 2;
        return { x: middle - (ratio * room.height) / 2, y: room.top, width: ratio * room.height, height: room.height };
      },
      MARGIN,
      ratio
    );
    const shot = await page.screenshot({ clip, omitBackground: true });
    const file = `room${light === "day" ? "Day" : "Night"}${name}.webp`;
    const { size } = await sharp(shot).resize(Math.round(tall * ratio), tall).webp({ quality, alphaQuality: 80, effort: 6 }).toFile(join(folder, "textures", file));
    console.log(`${file}: ${Math.round(size / 1000)} kB, from ${Math.round(clip.width)} by ${Math.round(clip.height)} at ${Math.round(clip.x)}, ${Math.round(clip.y)}`);
    await page.close();
  }

// Only the name, the first sentence and the room: nothing that looks as if it could be pressed
const page = await open(1200, 630, "day");
await page.addStyleTag({ content: ".site-nav, .room-hint, .room-loader, #avatar-note, #avatar-mood, #room-tip { visibility: hidden !important } .home .actions, .home-second { display: none !important }" });
await wait(2500);
const { size } = await sharp(await page.screenshot()).resize(1200, 630).jpeg({ quality: 86, mozjpeg: true }).toFile(join(folder, "og.jpg"));
console.log(`og.jpg: ${Math.round(size / 1000)} kB`);
await browser.close();
