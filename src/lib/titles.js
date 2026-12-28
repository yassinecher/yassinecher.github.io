import { t } from "../i18n/language.js";

// What each page is called: in the tab, in a search engine, in the preview of a shared link.
// The pages read it in the browser (lib/usePageTitle.js), the build writes it in the files it
// makes for every address (vite-plugins/pages.js).

export const aboutSite = () => ({
  title: t("Yassine Cherni, full-stack software engineer"),
  description: t("Systems I built, drawn as they are in the code: how each part works, the problems I met and how I solved them. Yassine Cherni, full-stack software engineer in Tunisia."),
});

export const aboutProjects = (projects) => ({
  title: t("Projects, by Yassine Cherni"),
  description: t("{n} projects by Yassine Cherni, with drawings of how they work inside.", { n: projects.length }),
});

export const aboutProject = (project) => ({
  title: t("{title}, by Yassine Cherni", { title: project.title }),
  description: t("{title}: {says}", { title: project.title, says: project.tagline }),
});
