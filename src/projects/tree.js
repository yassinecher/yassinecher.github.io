import { msg } from "../i18n/language.js";

// The tree of the projects: Projects, then a branch, then a project. The projects page, the menu,
// the path above each project and the cards under it all follow this order. A branch can be linked
// to: /projects#platforms

export const branches = [
  {
    id: "platforms",
    title: msg("Platforms made of services"),
    says: msg("Several services, each with its own database, behind one gateway."),
    object: "arches",
    projects: ["medianet", "nextrole"],
  },
  {
    id: "trades",
    title: msg("Applications for a trade"),
    says: msg("One server and one database, for people who work with them every day."),
    object: "toolbox",
    projects: ["batigo", "oscar-recrutement", "appointmentease", "expertdrive", "pedaflux"],
  },
  {
    id: "websites",
    title: msg("Websites and shops"),
    says: msg("Open to everybody, from the first page to the checkout."),
    object: "shopfront",
    projects: ["gaminggear", "guidiny", "portfolio-3d", "auxtar-group"],
  },
  {
    id: "ai",
    title: msg("AI and data"),
    says: msg("Models trained on data, and the programs that ask them."),
    object: "robot",
    projects: ["pc-build-recommender", "emergency-ai"],
  },
  {
    id: "devices",
    title: msg("Phones and devices"),
    says: msg("In a pocket, or on a table with sensors."),
    object: "phone",
    projects: ["mindtrack", "orange-iot"],
  },
];

export const order = branches.flatMap((branch) => branch.projects);
export const branchOf = (folder) => branches.find((branch) => branch.projects.includes(folder));
