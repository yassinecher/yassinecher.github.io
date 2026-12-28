import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigationType, useSearchParams } from "react-router-dom";
import { ProjectCard } from "../components/project/ProjectCard";
import { SiteNav } from "../components/site/Nav";
import { ContactBand, SiteFooter } from "../components/site/SiteChrome";
import { groups, nameOf } from "../data/technologies";
import { Emblem } from "../design-system/Emblem";
import { named, t } from "../i18n/language";
import { goTo, usePlace } from "../lib/place";
import { aboutProjects } from "../lib/titles";
import { useMedia } from "../lib/useMedia";
import { usePageTitle } from "../lib/usePageTitle";
import { warmPages } from "../lib/warm";
import { inFolder, projects, projectsUsing } from "../projects";
import { objects } from "../projects/emblems";
import { thumbOf } from "../projects/thumbs";
import { branches } from "../projects/tree";

// The tree of the projects, drawn like the architectures: five branches, and from each one a line
// to every project it holds. The chosen technology is kept in the address, so a list can be linked
// to: /projects?tech=rabbitmq

const COLUMNS = 6;
let kept = null; // the branches you had open, for when you come back
const isLarge = (p) => p.level === "source"; // there is code, so there is a drawing to show

/** Where the cards of a branch go: a large one takes half a row, a small one a third if they are three. */
const inRows = (list) => {
  const third = list.filter((p) => !isLarge(p)).length % 3 === 0;
  const span = (p) => (isLarge(p) || !third ? 3 : 2);
  let at = 0;
  return list.map((project, i) => {
    const first = at === 0;
    at += span(project);
    const last = !list[i + 1] || at + span(list[i + 1]) > COLUMNS;
    if (last) at = 0;
    return { project, span: span(project), first, last };
  });
};

const Branch = ({ branch, technology, open, onToggle, folds }) => (
  <section id={branch.id} className="branch" data-open={open} aria-labelledby={`${branch.id}-title`}>
    <div className="card branch-card">
      <div className="branch-head">
        <h2 className="title-3" id={`${branch.id}-title`}>
          {folds ? <button type="button" className="card-link" aria-expanded={open} onClick={onToggle}>{t(branch.title)}</button> : t(branch.title)}
        </h2>
        <p className="branch-says">{t(branch.says)}</p>
        <p className="branch-count">{branch.projects.length === 1 ? t("1 project") : t("{n} projects", { n: branch.projects.length })}</p>
      </div>
      <Emblem of={objects[branch.object]} eager />
    </div>
    <ol className="branch-projects">
      {inRows(branch.projects).map(({ project, span, first, last }) => (
        <li key={project.slug} style={{ "--span": span }} data-first={first || undefined} data-last={last || undefined}>
          <ProjectCard project={project} thumb={isLarge(project) ? thumbOf(project.folder) : null} large={span === 3} technology={technology} />
        </li>
      ))}
    </ol>
  </section>
);

export const ProjectsIndex = () => {
  const [params, setParams] = useSearchParams();
  const { state, hash } = useLocation(); // state.missing: somebody came with the address of a project that does not exist
  const kinds = useMemo(() => new Set(projects.flatMap((p) => p.categories)), []);
  const kind = kinds.has(params.get("kind")) ? params.get("kind") : ""; // from older links
  const tech = projectsUsing(params.get("tech")).length ? params.get("tech") : "";
  const wanted = branches.find((b) => b.id === hash.slice(1))?.id;
  // On a phone a branch opens under your finger, so that the five of them stay close together
  const folds = useMedia("(max-width: 63.9375rem)");
  const back = useNavigationType() === "POP";
  const [opened, setOpened] = useState(() => (back && kept) || new Set([wanted ?? branches[0].id]));
  const toggle = (id) =>
    setOpened((now) => {
      const next = new Set(now);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const choose = (value) => {
    const next = new URLSearchParams(params);
    if (value) next.set("tech", value);
    else next.delete("tech");
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const fits = (p) => (!kind || p.categories.includes(kind)) && (!tech || p.technologies.some((t) => t.id === tech));
  const tree = branches.map((b) => ({ ...b, projects: b.projects.map(inFolder).filter(fits) })).filter((b) => b.projects.length);
  const count = tree.reduce((sum, b) => sum + b.projects.length, 0);
  const filtered = !!(tech || kind);

  usePageTitle(aboutProjects(projects));
  usePlace(wanted);
  useEffect(warmPages, []);
  useEffect(() => {
    kept = opened;
  }, [opened]);
  useEffect(() => {
    if (wanted) setOpened((now) => new Set([...now, wanted]));
    goTo(document.getElementById(wanted));
  }, [wanted]);

  return (
    <div className="site">
      <SiteNav />
      <main className="on-page page-width">
        <header className="tree-head">
          <div>
            <h1 className="title-1">{t("Projects")}</h1>
            <p className="lead">{t("Choose a branch, then a project. Where the code could be read, the card shows the drawing I made from it.")}</p>
          </div>
          <form className="tree-filter" onSubmit={(e) => e.preventDefault()}>
            <label>
              <span>{t("Made with")}</span>
              <select value={tech} onChange={(e) => choose(e.target.value)}>
                <option value="">{t("any technology")}</option>
                {groups.map((group) => {
                  const used = Object.entries(group.items).filter(([id]) => projectsUsing(id).length);
                  return (
                    used.length > 0 && (
                      <optgroup key={group.name} label={t(group.name)}>
                        {used.map(([id]) => (
                          <option key={id} value={id}>{`${nameOf(id)} (${projectsUsing(id).length})`}</option>
                        ))}
                      </optgroup>
                    )
                  );
                })}
              </select>
            </label>
            <output aria-live="polite">
              {filtered ? t("{count} of {n} projects", { count, n: projects.length }) : t("{n} projects", { n: projects.length })}
              {kind && t(" of the kind \"{kind}\"", { kind: named(kind) })}
              {tech && t(". The parts made with {name} are in yellow", { name: nameOf(tech) })}.{" "}
              {filtered && (
                <button type="button" className="link" onClick={() => setParams({}, { replace: true, preventScrollReset: true })}>{t("Show all")}</button>
              )}
            </output>
          </form>
        </header>
        {state?.missing && <p className="read tree-missing" role="status">{t("There is no project at this address. Here are all of them.")}</p>}
        {tree.length ? (
          <div className="tree">
            {tree.map((branch) => (
              <Branch key={branch.id} branch={branch} technology={tech || null} folds={folds && !filtered} open={filtered || opened.has(branch.id)} onToggle={() => toggle(branch.id)} />
            ))}
          </div>
        ) : (
          <p className="read">{t("No project of this kind uses {name}.", { name: nameOf(tech) })}</p>
        )}
      </main>
      <ContactBand />
      <SiteFooter />
    </div>
  );
};
