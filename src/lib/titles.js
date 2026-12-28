// What each page is called: in the tab, in a search engine, in the preview of a shared link.
// The pages read it in the browser (lib/usePageTitle.js), the build writes it in the files it
// makes for every address (vite-plugins/pages.js).

export const SITE = {
  title: "Yassine Cherni, full-stack software engineer",
  description:
    "Systems I built, drawn as they are in the code: how each part works, the problems I met and how I solved them. Yassine Cherni, full-stack software engineer in Tunisia.",
};

export const aboutProjects = (projects) => ({
  title: "Projects, by Yassine Cherni",
  description: `${projects.length} projects by Yassine Cherni, with drawings of how they work inside.`,
});

export const aboutProject = (project) => ({
  title: `${project.title}, by Yassine Cherni`,
  description: `${project.title}: ${project.tagline}`,
});
