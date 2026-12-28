import { Suspense, lazy, useState } from "react";
import { Navigate, Route, Routes, matchPath } from "react-router-dom";
import { ThemeSync } from "./lib/theme";
import { getProject, loadCase } from "./projects";

// Each page is downloaded on its own: a link to a project (from the CV, from LinkedIn) opens without
// the 3D engine of the home page, and the home page without the case studies.
const page = (path, load) => {
  let Loaded = null;
  const get = () =>
    load().then((Page) => {
      Loaded = Page;
      return { default: Page };
    });
  const Lazy = lazy(get);
  // One that is there already shows at once, without the empty moment of a lazy one
  const Page = () => {
    const [Now] = useState(() => Loaded ?? Lazy);
    return <Now />;
  };
  return { path, Page, get };
};
const pages = [
  page("/", () => import("./pages/Home").then((m) => m.Home)),
  page("/projects", () => import("./pages/ProjectsIndex").then((m) => m.ProjectsIndex)),
  page("/projects/:slug", () => import("./pages/ProjectDetail").then((m) => m.ProjectDetail)),
];

/**
 * Downloads all that the page at this address needs, before it is shown. Its text is in the file
 * already (vite-plugins/pages.js): the application replaces it with the same thing, in one go.
 */
export const prepare = async (address) => {
  const wanted = pages.find(({ path }) => matchPath(path, address));
  const project = getProject(matchPath("/projects/:slug", address)?.params.slug);
  await Promise.all([wanted?.get(), project && loadCase(project)]);
};

function App() {
  return (
    <>
      <ThemeSync />
      <Suspense fallback={<div className="min-h-screen" />}>
        <Routes>
          {pages.map(({ path, Page }) => (
            <Route key={path} path={path} element={<Page />} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default App;
