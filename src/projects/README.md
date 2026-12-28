# The projects

One folder for each project. A fact is written here once, and everything on the site is made from it: the tree of the projects, the pages, the plans, the 3D models, the parts lists.

| File | What it holds |
|---|---|
| `project.json` | The facts: role, dates, brief, figures, technologies, sources, limits, ideas for later |
| `architecture.json` | The parts, what travels between them, the requests to follow, the steps of a delivery |
| `challenges.json` | The problems, how they were solved (`changes`: each rule before and after, `measures`: a table) and what the solution costs |
| `decisions.json` | The choices: situation, decision, `why`, consequences. `whyStatus: "inferred"` when the reason is not written anywhere |
| `documentation.mdx` | The text of the page. It calls the facts with the blocks below and does not copy them |
| `look.json` | How it looks: its light, its emblem, and the object of each part. No facts here |
| `fr.json` | The French of every sentence in the files above |

Three files are about all of them: [tree.js](tree.js) has the branches and the order, [chapters.js](chapters.js) says which chapter each section belongs to, and [index.js](index.js) is where the pages read the projects from.

`project.json`, `look.json` and `documentation.mdx` are required. A project without `architecture.json` has a page without a drawing, which is better than a drawing that was guessed.

## In French

The facts are written once, in English. `fr.json` gives the French of each sentence, by its English words; `same` lists what is not translated, such as the name of a class:

```json
{ "texts": { "Reads the token of each request.": "Lit le jeton de chaque requête." }, "same": ["OffresService"] }
```

After a change of a sentence, `npm run check` says which ones have no French, and which French is about a sentence that is gone. Type normal spaces before `:` and `?`: the ones that do not break are put in by the build. The titles of the sections are in [sections.fr.json](../i18n/sections.fr.json), the words of the menus and buttons in [interface.fr.json](../i18n/interface.fr.json).

## What may be written

Every part, problem and decision has a `status`, and the page shows it.

| `status` | Meaning | On the drawing |
|---|---|---|
| `verified` | Read in the source code or in a written report | A filled box |
| `inferred` | The code strongly suggests it, but nothing states it | A filled box |
| `stated` | It comes from the CV, and there is no code to read | An empty box, "from my CV" |
| `planned` | Installed or planned, and nothing uses it | Red pencil, "installed, not used" |
| `unknown` | The code does not settle it | Red pencil, "not seen in the code" |

- **A part has its name in the code**: `OffresService`, not "Backend". The reader should be able to search for it.
- **Being in the repository is not enough**. Look for who calls it. Code that nothing calls is not a part.
- **A figure has a source**, or it is not written.
- **A problem has a trace** in the code or in its history. A difficulty that anybody could have had is not a story.
- **What is not built goes in `improvements`**, never in the text as if it existed.
- **Nothing that would help an attack** on a system that is online, no address of a server, no name of a teammate.

### Proofs

A proof is `"<source>:<path>"`. The source is a key of `sources` in `project.json`, with the commit that was read:

```json
"sources": {
  "code": { "label": "GamingGear-store", "url": "https://github.com/…", "commit": "6f30f13…", "visibility": "public" }
}
```

A `public` file is linked at that exact commit, so the link never changes its meaning. A `private` or `unpublished` one is named and not linked. A sentence is allowed too: `"Counted in the code"`.

## `architecture.json`

```json
{
  "id": "offres",
  "name": "Offres, Candidature",
  "kind": "module",
  "zone": "api",
  "at": [2, 1],
  "tech": ["spring-boot@3.1", "jpa"],
  "does": "Offers, applications and the search with its ten filters.",
  "size": { "endpoints": 12 },
  "status": "verified",
  "evidence": ["api:src/main/java/…/OffresService.java"]
}
```

- `kind` gives the word that says what it is. The list is in [graph.js](../architecture-renderer/graph.js). What it looks like is in `look.json`.
- `at` is the column and the row, and the only thing about drawing in this file. The lines find their way alone when the site is built ([layout.js](../architecture-renderer/layout.js)), and the 3D model uses the same places.
- `size` with `height` at the top of the file gives the height of the blocks. Without a measure that means something, leave `height` out: the page then offers no 3D model.
- `by` is `me`, `team` or `both`, for a project made with others.
- `outside: true` is a service run by another company.

A connection goes from the one who asks to the one who answers. Its `type` decides how it looks: `http`, `call`, `auth`, `sql`, `file`, `event`, `mail`, `stream`, `discovery`, or `unknown` when they are linked and the code does not say how ([lines.js](../architecture-renderer/lines.js)).

A flow is a request that can be followed step by step. Each step starts where the last one ended, unless it says `who` starts again. `"back": true` is the answer, on the same connections in reverse. **It ends with the person who asked**: a database answers the service, and the service answers the person.

## `look.json`

```json
{
  "light": "#8e3019",
  "emblem": "rocket",
  "parts": { "auth-service": "vault", "auth-db": "drum+vault" }
}
```

- `light` is the colour of its board. Every other colour of the page is mixed from it ([the design system](../design-system/README.md)).
- `emblem` is the object that stands for the project on its card.
- `parts` gives an object to each part of the drawing, and never the same one twice. They are in [objects](../architecture-renderer/objects), one file each. `drum+vault` is a safe on a drum: the database of the accounts.

## Blocks for `documentation.mdx`

Every `##` becomes a line of the menu beside the text, under one of the chapters of [chapters.js](chapters.js).

| Block | Shows |
|---|---|
| `<Users />` `<Goals />` `<Mine />` | Who it is for, the objectives, what I did and what others did |
| `<FlowLinks />` | The requests to follow on the drawing |
| `<Part id="…" />` | The name of a part, which opens it on the drawing |
| `<MyParts>…</MyParts>` | A sentence that shows my parts on a team's drawing. It brings its own full stop |
| `<Decisions />` | All the decisions, or some: `only={["…"]}` |
| `<Challenges />` `<ChallengeLink id="…" />` | The problems, and a link to one of them |
| `<Stores />` `<Outside />` | The databases and files, the services of other companies |
| `<Delivery />` | The way from a change to the live site |
| `<Results />` `<Gallery />` | Measures before and after, pictures |
| `<Lessons />` `<Limits />` `<Improvements />` | What I learned, what does not work, what I would do next |

Code goes in a normal block with the name of its file: ```` ```java title="OffresService.java" ````.

## Adding a project

1. Make a folder with the three files. The smallest one to copy is [emergency-ai](emergency-ai/project.json), and [expertdrive](expertdrive/) is a small one with a drawing.
2. Add the name of the folder to a branch in [tree.js](tree.js).
3. Name its technologies with the ids of [technologies.js](../data/technologies.js), with a version if it is known: `"angular@16"`.
4. Run `npm run check`. It says what is missing, which two files disagree and which request jumps from one place to another. It also runs before every build, and stops it.
