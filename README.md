# Yassine Cherni — Portfolio

My portfolio. Each project has a case study, and nearly every one has a drawing of its architecture that can be explored. The drawings are made from facts read in the code of the project. Where there was no code to read, the page says so.

**Live portfolio:** https://yassinecher.github.io/

## Overview

- **A tree of the projects**, in five branches, on large cards. A project opens the same way: its chapters are cards.
- **A page for each project** under `/projects/<slug>`: a summary to read in two minutes, then the decisions, the problems and their solutions, with links to the files that prove them.
- **A drawing for each architecture**, as a plan, as a 3D model and as a list. On a phone it is one column that opens in place. Every part is an object of its own: a safe for the accounts, a bell for the notifications. Choose one to see who it talks to, or follow a request step by step.
- **A home page with a 3D room**, where I type, drink coffee and answer when I am called. The room comes from [My Room in 3D](https://github.com/brunosimon/my-room-in-3d) by Bruno Simon.
- **English and French**: the French pages are under `/fr`, and the menu switches from a page to the same one in the other language.
- **Daylight and evening**: the site follows the hour in Tunis, or the switch in the menu.

## How it is organised

| Folder | What it holds |
|---|---|
| [`src/projects`](src/projects/README.md) | The facts and the text of each project. Everything about a project is written there, once |
| [`src/architecture-renderer`](src/architecture-renderer) | Draws an architecture from its data: plan, 3D model, parts list |
| [`src/design-system`](src/design-system/README.md) | Colours, type, shared components, and what each colour means |
| `src/components`, `src/pages` | The blocks of a case study, the menu, the pages |
| `src/scene` | The 3D room of the home page |
| `src/i18n` | The two languages: which one a page is in, and the French words of the menus and buttons |
| `src/data` | My profile, and the names of the technologies |
| `vite-plugins` | What is prepared when the site is built: the way of each line, the objects, the texts, and one file per address with its own title and text |
| [`scripts/shrink`](scripts/shrink/README.md) | Makes the light copies of the 3D models, pictures and fonts that the site serves |

To add or correct a project, read [`src/projects/README.md`](src/projects/README.md).

## Tech stack

| Area | Technology |
|---|---|
| UI | React 18, React Router |
| 3D | Three.js, React Three Fiber, Drei |
| Texts | MDX |
| Styling | Tailwind CSS 4 |
| Build tool | Vite |
| State | Jotai |
| Scrolling | Lenis |

## Run locally

You need Node.js and npm.

```bash
npm ci
npm run dev
```

`npm run check` reads all the projects and says where two facts disagree, or where a sentence has no French. `npm run build` runs it first, then builds the site in `dist`.

## Deployment

Each push on `main` is checked, built and published on GitHub Pages by [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

## Author

[Yassine Cherni](https://github.com/yassinecher)
