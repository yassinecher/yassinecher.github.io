# The design system

**The page takes its light from the room.** The home page has a room with plaster, wood, brick and a lamp, and the whole site is lit like it. One colour decides all the others, and each project has its own. A project opens on a board in that colour, with its drawing on it. What comes after is quiet and made to be read.

Everything on a drawing is an object that you could pick up: a safe for the accounts, a bell for the notifications, a drum for what is stored. No object is used twice on a drawing.

## Files

| File | What it decides |
|---|---|
| [tokens.css](tokens.css) | Every colour, typeface and size, for the day and for the evening |
| [base.css](base.css) | Elements without a class: focus, selection, links, headings |
| [components.css](components.css) | What pages share: cards, titles, buttons, links, tables, code |
| [fonts.css](fonts.css) | The three typefaces, served with the site ([how they are made](../../scripts/shrink/README.md)) |
| `Emblem` `Numeral` `Evidence` `Code` `Segmented` | An object on its tile, the number of a part, how sure a statement is, a piece of code, a choice between views |
| [../architecture-renderer](../architecture-renderer) | The drawing: plan, 3D model, parts list, key, and the strip that explains a selection |
| [../architecture-renderer/objects](../architecture-renderer/objects) | One file for each object |
| [../components/project](../components/project) | The card of a project, its chapters, the blocks of a case study, the menu beside the text |
| `site.css` `tree.css` `pages.css` `home.css` | The frame, the tree of the projects, the project pages, the home page |
| [print.css](print.css) | The same pages on paper: ink on white, only by changing the tokens |

The tokens are a Tailwind theme, so each one is also a utility: `bg-sheet`, `text-soft`, `font-read`.

## The light

`--light` is the only colour a page chooses. The ground, the cards, the ink and the board are mixed from it in `tokens.css`, by day and in the evening.

- A whole page: `useLight("#8e3019")`, from [light.js](../lib/light.js).
- A part of a page: `data-light` and its own `--light`. This is how a card shows the colour of the board it opens.

A light is dark, warm or earthy, and white words have to be readable on it: at least 4.5 to 1.

| Token | Where it is allowed |
|---|---|
| `sheet` | Under a drawing, on the card that opens it, and nowhere else |
| `mark` | The lamp: what the reader has selected or points at, and the step being followed |
| `pencil` | A problem, a limit, a part that was never built |
| `ground` `wash` `card` `ink` `soft` `rule` | The page |

Nothing is said by colour alone. A line also has a pattern, a status also has a word and a square, a selected button also has `aria-pressed`.

## The objects

An object is a few solids in a file of its own: boxes, rods, panels, in twelve paints taken from the room. The picture on the plan, the emblem on a card and the 3D model are all made from the same solids, so they cannot disagree.

```js
/** A safe with its wheel: accounts, roles, permissions. */
export default [
  box(0, 4, 0, 38, 36, 30, "pine"),
  …
];
```

- It shows what the part **does**, not what it is made with. A technology is written in words.
- `drum+vault` puts one on the other: the database of the accounts. `window+rocket` is a page about startups. The first part says what kind of thing it is, the second what it is about.
- Which part has which object is in the `look.json` of the project. `npm run check` refuses a drawing with the same object twice.

## Cards

Navigation is made of large cards, and they are a tree: projects, five branches, a project, its chapters. A card has an object, a name, and one sentence that helps to choose. One link covers all of it. The card you point at gets the edge of the lamp.

What is not a choice is not a card. Text stays on the ground.

## Type

- **Archivo** carries the titles (wide), the interface (normal) and the names on the drawings (narrow). One typeface with a width axis does three jobs.
- **Literata** is for reading.
- **Iosevka** is for code and the paths of files. Not for labels.

Text is 13, 15 or 18 pixels, then the titles. A line of text stays under 80 characters.

## How a drawing is read

- The colour of a line is its family, and its pattern is the exact kind: a full line is an HTTP request, a dashed one is a call inside the same program.
- A dot is a branch. Two lines that cross without a dot are not connected.
- A card in outline is a service run by another company. An empty one is known from the CV only. Red pencil does not exist, or could not be found.
- The 3D model starts exactly over the plan, then stands up. Its height is a measure counted in the code, written in the key.

## 3D

It is used twice: to show the size of each part of a system, and for the room on the home page. It never replaces text. Every model has a plan and a list that say the same thing, and it is not loaded on a phone.

## Movement

Something moves when it answers the reader: a request that travels, a model that stands up, a man who turns his head. With reduced motion, the drawings change at once and the model does not open by itself.

## Speed

The text comes first. Each address has its page in its own file, written by the build, and the application takes it over when it has arrived. The room comes after the text, and what is far down is laid out when you get near it.

## Words

Short sentences, first person, the real names. A button says what happens. What does not work is said as plainly as what does.
