// The chapters of a case study, in the order they are read. Each one is a card on the page of the
// project and a group in the menu beside the text. A section with a new title has to be given to
// one of them (scripts/check-projects.mjs makes sure of it).

const CHAPTERS = [
  {
    id: "project",
    title: "The project",
    object: "openbook",
    sections: ["Introduction", "The problem", "The challenge", "The idea", "Objectives", "My role", "Research and planning", "The work", "What it does"],
  },
  {
    id: "inside",
    title: "How it works",
    object: "blueprint",
    sections: ["Architecture", "Core features", "Database design", "API and integrations", "Security and permissions", "The data", "The API", "The drawings", "The room", "What the data says"],
  },
  { id: "delivery", title: "How it is delivered", object: "truck", sections: ["Deployment", "Testing and quality"] },
  {
    id: "lessons",
    title: "Problems and lessons",
    object: "lightbulb",
    sections: ["Challenges and solutions", "Results", "What I learned", "Limits and next steps", "Limits", "What is missing here", "Where it stands"],
  },
];

export const chapterOf = (title) => CHAPTERS.find((chapter) => chapter.sections.includes(title));

/** The sections of a page ({ id, title }) by chapter, without the empty ones. */
export const inChapters = (sections) =>
  CHAPTERS.map(({ sections: titles, ...chapter }) => ({ ...chapter, sections: sections.filter((s) => titles.includes(s.title)) })).filter((chapter) => chapter.sections.length);
