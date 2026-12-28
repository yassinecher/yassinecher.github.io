// Every page, drawing and list on the site reads projects from here, and nothing about a project
// is written anywhere else. What each file holds: src/projects/README.md

import { tech } from "../data/technologies.js";
import { branchOf, order } from "./tree.js";

const byFolder = (modules) => Object.fromEntries(Object.entries(modules).map(([path, value]) => [path.split("/")[1], value]));

// What lists, cards and the top of a page show. The rest of project.json comes with the page
const cards = byFolder(import.meta.glob("./*/project.json", { eager: true, query: "?card", import: "default" }));
const lights = byFolder(import.meta.glob("./*/look.json", { eager: true, import: "light" }));

// Loaded with the page of one project, not before
const parts = {
  profile: byFolder(import.meta.glob("./*/project.json", { import: "default" })),
  architecture: byFolder(import.meta.glob("./*/architecture.json", { import: "default" })),
  drawing: byFolder(import.meta.glob("./*/architecture.json", { query: "?drawing", import: "default" })),
  solids: byFolder(import.meta.glob("./*/architecture.json", { query: "?solids", import: "default" })),
  challenges: byFolder(import.meta.glob("./*/challenges.json", { import: "default" })),
  decisions: byFolder(import.meta.glob("./*/decisions.json", { import: "default" })),
  documentation: byFolder(import.meta.glob("./*/documentation.mdx")),
};

export const projects = order.map((folder) => ({
  ...cards[folder],
  folder,
  branch: branchOf(folder),
  technologies: cards[folder].technologies.map(tech),
  light: lights[folder], // the colour its page and its card are lit with
  drawn: folder in parts.architecture,
}));
export const featured = projects.filter((p) => p.featured);
export const getProject = (slug) => projects.find((p) => p.slug === slug);
export const inFolder = (folder) => projects.find((p) => p.folder === folder);
export const projectsUsing = (id) => projects.filter((p) => p.technologies.some((t) => t.id === id));

/** The objects of a drawing as solids, for its 3D model. */
export const loadSolids = (project) => parts.solids[project.folder]();

const cache = new Map();
const ready = new Map();
/** The same as loadCase, for a project whose page has been downloaded: at once, or null. */
export const readyCase = (project) => ready.get(project.folder) ?? null;
/** Everything a project page needs: { project, architecture, drawing, challenges, decisions, Documentation, toc }. */
export const loadCase = (project) => {
  const { folder } = project;
  if (!cache.has(folder)) {
    const load = (name) => parts[name][folder]?.() ?? Promise.resolve(null);
    const all = Promise.all(["profile", "architecture", "drawing", "challenges", "decisions", "documentation"].map(load)).then(
      ([profile, architecture, drawing, challenges, decisions, documentation]) => ({
        project: { ...profile, ...project, role: profile.role },
        architecture,
        drawing,
        challenges: challenges?.challenges ?? [],
        decisions: decisions?.decisions ?? [],
        Documentation: documentation?.default ?? null,
        toc: documentation?.toc ?? [],
      })
    );
    all.then((value) => ready.set(folder, value)).catch(() => cache.delete(folder)); // a failed download can be tried again
    cache.set(folder, all);
  }
  return cache.get(folder);
};
