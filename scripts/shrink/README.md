# shrink

The room, the avatar and the fonts are served as light copies. This folder makes them.

```sh
cd scripts/shrink
npm install
npm start
```

It is only needed when a file in `originals/` changes, or when a font needs more letters. The site does not depend on it: it has its own `package.json`, and what it writes is in git.

| Original | What the site serves | On the line |
| --- | --- | --- |
| `roomModel.glb`, 277 kB | `public/models/roomModel.glb` | 209 kB |
| `avatar1.glb`, 964 kB | `public/models/avatar1.glb` | 262 kB |
| `bakedDay.jpg`, 664 kB | `public/textures/bakedDay.webp` | 268 kB |
| `bakedNight.jpg`, 575 kB | `public/textures/bakedNight.webp` | 219 kB |
| `lightMap.jpg`, 302 kB | `public/textures/lightMap.webp` | 74 kB |
| `typing.json`, 316 kB | `public/animations/typing.json` | 16 kB |
| Archivo, Literata, Iosevka (npm) | `src/design-system/fonts/*.woff2` | 126 kB |

What is left out, and why nobody sees it:

- The room had three sets of picture coordinates. Its painted light uses the first.
- The avatar had glasses that he does not wear, and pictures for how shiny each thing is. A single number per material looks the same here.
- Shapes are packed with Draco. They stay within 0.005 % of their size.
- The typing animation moved the legs and the fingers on every frame, though they are moved by the code (`src/components/Avatar.jsx`). They keep one frame.
- The fonts keep the letters of English and French, and the widths and weights the site uses. If the drawings should write narrower than 62 %, change it here, in `src/design-system/fonts.css` and in `src/architecture-renderer/labels.js`.

If you replace an original, look at the room, at the avatar's face and at the mug afterwards, by day and in the evening.

## The pictures of the room

```sh
npm run dev            # in the main folder: the site has to be running
cd scripts/shrink
npm install
npm run still
```

`still.mjs` photographs the room by day and in the evening, for a computer and for a phone (`public/textures/room*.webp`, 25 to 54 kB). The page shows one of them until the room itself is ready. It also makes `public/og.jpg`, the picture that shows when somebody shares the address.

Take them again when the room, its colours or the first stop of its camera change. If they are out of date, the room jumps a little when it appears.
