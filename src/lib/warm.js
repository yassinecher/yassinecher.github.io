import { loadCase } from "../projects";

// Downloads the page of a project as soon as somebody shows interest in it: the pointer comes over
// its card, the keyboard reaches it, or a finger touches it. By the time the click arrives most of
// it is there.
const done = new Set();
const page = () => import("../pages/ProjectDetail");
const start = (project) => {
  if (done.has(project.folder) || navigator.connection?.saveData) return;
  done.add(project.folder);
  Promise.all([page(), loadCase(project)]).catch(() => done.delete(project.folder));
};

/** The code of the other pages, once nothing else is going on: a click then opens them at once. */
export const warmPages = () => {
  if (navigator.connection?.saveData) return;
  const all = () => [page(), import("../pages/ProjectsIndex"), import("../pages/Home")].forEach((one) => one.catch(() => {}));
  if (window.requestIdleCallback) window.requestIdleCallback(all, { timeout: 5000 });
  else setTimeout(all, 1500);
};

export const warm = (project) => ({
  onPointerEnter: (e) => e.pointerType === "mouse" && start(project),
  onPointerDown: () => start(project),
  onFocus: () => start(project),
});
