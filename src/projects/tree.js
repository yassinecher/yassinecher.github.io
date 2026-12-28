// The tree of the projects: Projects, then a branch, then a project. The projects page, the menu,
// the path above each project and the cards under it all follow this order. A branch can be linked
// to: /projects#platforms

export const branches = [
  {
    id: "platforms",
    title: "Platforms made of services",
    says: "Several services, each with its own database, behind one gateway.",
    object: "arches",
    projects: ["medianet", "nextrole"],
  },
  {
    id: "trades",
    title: "Applications for a trade",
    says: "One server and one database, for people who work with them every day.",
    object: "toolbox",
    projects: ["batigo", "oscar-recrutement", "appointmentease", "expertdrive", "pedaflux"],
  },
  {
    id: "websites",
    title: "Websites and shops",
    says: "Open to everybody, from the first page to the checkout.",
    object: "shopfront",
    projects: ["gaminggear", "guidiny", "portfolio-3d", "auxtar-group"],
  },
  {
    id: "ai",
    title: "AI and data",
    says: "Models trained on data, and the programs that ask them.",
    object: "robot",
    projects: ["pc-build-recommender", "emergency-ai"],
  },
  {
    id: "devices",
    title: "Phones and devices",
    says: "In a pocket, or on a table with sensors.",
    object: "phone",
    projects: ["mindtrack", "orange-iot"],
  },
];

export const order = branches.flatMap((branch) => branch.projects);
export const branchOf = (folder) => branches.find((branch) => branch.projects.includes(folder));
