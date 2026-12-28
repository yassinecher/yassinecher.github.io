import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useLocation, useParams, useSearchParams } from "react-router-dom";
import { Sheet } from "../architecture-renderer/Sheet";
import { SourceLink } from "../architecture-renderer/SourceLink";
import { useViewer } from "../architecture-renderer/useViewer";
import { CaseProvider } from "../components/project/CaseContext";
import { Chapters } from "../components/project/Chapters";
import { AllProjectsCard, ProjectCard } from "../components/project/ProjectCard";
import { SectionNav } from "../components/project/SectionNav";
import { mdxComponents } from "../components/project/blocks";
import { ContactBand, SiteFooter } from "../components/site/SiteChrome";
import { SiteNav } from "../components/site/Nav";
import { EVIDENCE, EvidenceMark } from "../design-system/Evidence";
import { msg, rich, t } from "../i18n/language";
import { asset } from "../lib/asset";
import { useLight } from "../lib/light";
import { goTo, usePlace } from "../lib/place";
import { aboutProject } from "../lib/titles";
import { usePageTitle } from "../lib/usePageTitle";
import { warmPages } from "../lib/warm";
import { withVersion } from "../lib/words";
import { getProject, inFolder, loadCase, loadSolids, readyCase } from "../projects";
import { inChapters } from "../projects/chapters";

const sourcesChapter = () => {
  const title = t("Where this comes from");
  return { id: "sources", title, object: "magnifier", sections: [{ id: "sources", title }] };
};

const Actions = ({ project }) => {
  const live = project.links.find((l) => /live/i.test(l.label));
  const others = project.links.filter((l) => l !== live);
  return (
    <div className="actions">
      {live && (
        <a className="button" href={live.url} target="_blank" rel="noreferrer">
          {t("Open the live site")}
        </a>
      )}
      <a className="link" href="#brief">{t("Read it in two minutes")}</a>
      {others.map((link) => (
        <a key={link.url} className="link" href={link.url} target="_blank" rel="noreferrer">
          {t(link.label)}
        </a>
      ))}
    </div>
  );
};

const TitleBlock = ({ project, viewer }) => {
  const row = (label, value) =>
    value && (
      <div>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    );
  return (
    <dl className="title-block">
      {row(t("What it is"), `${project.kind}. ${project.context}`)}
      {row(t("My role"), [project.role.title, project.role.team].filter(Boolean).join(". ").replace(/\.\./g, "."))}
      {row(t("When"), project.period.label)}
      {row(t("Today"), project.state)}
      {row(
        t("Made with"),
        <span className="made-with">
          {project.technologies.map((made) =>
            viewer ? (
              <button key={made.id} type="button" className="link" aria-pressed={viewer.technology === made.id} onClick={() => { viewer.setTechnology(made.id); viewer.show(); }} title={t("Show the parts made with {name}", { name: made.name })}>
                {withVersion(made)}
              </button>
            ) : (
              <Link key={made.id} className="link" to={`/projects?tech=${made.id}`} title={t("Projects with {name}", { name: made.name })}>
                {withVersion(made)}
              </Link>
            )
          )}
        </span>
      )}
    </dl>
  );
};

const Brief = ({ project }) => {
  const { brief, figures, cover } = project;
  const parts = [
    [t("The problem"), brief.problem],
    [t("What I built"), brief.built],
    [t("The hardest part"), brief.hardest],
    [t("How I solved it"), brief.solved],
    [t("The result"), brief.result],
  ].filter(([, text]) => text);
  return (
    <section id="brief" className="brief page-width">
      <h2 className="title-2">{t("In two minutes")}</h2>
      <div className="brief-grid">
        <div className="brief-parts">
          {parts.map(([title, text]) => (
            <div key={title}>
              <h3 className="title-3">{title}</h3>
              <p className="read">
                {text}
                {text === brief.solved && brief.solvedIn?.length > 0 && <> <a className="link" href={`#${brief.solvedIn[0]}`}>{t("Read the whole story")}</a></>}
              </p>
            </div>
          ))}
        </div>
        {(figures.length > 0 || cover?.src) && (
          <div className="brief-side">
            {cover?.src && <img src={asset(cover.src)} alt={cover.alt ?? t("Screen of {title}", { title: project.title })} loading="lazy" decoding="async" />}
            {figures.length > 0 && (
              <table className="figures">
                <caption className="sr-only">{t("{title} in figures", { title: project.title })}</caption>
                <tbody>
                  {figures.map((f) => (
                    <tr key={f.label}>
                      <th scope="row">{f.value}</th>
                      <td>
                        {f.label}
                        <span className="quiet"><SourceLink reference={f.source} sources={project.sources} /></span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

const access = ({ visibility, commit }) => {
  if (visibility === "private") return t("Private repository. I can show it on request.");
  if (visibility === "unpublished") return t("Not published. I can send it on request.");
  if (commit === "main") return t("Public. The links open it as it is today.");
  return commit ? t("Public. You can open the exact version I describe.") : t("Public.");
};

const Sources = ({ project }) => (
  <section id="sources" className="sources page-width">
    <h2 className="title-2">{t("Where this comes from")}</h2>
    <div className="sources-grid">
      <p className="read">{project.evidence.note}</p>
      <div>
        <table className="table">
          <thead>
            <tr>
              <th scope="col">{t("Source")}</th>
              <th scope="col">{t("Access")}</th>
            </tr>
          </thead>
          <tbody>
            {Object.values(project.sources).map((s) => (
              <tr key={s.label}>
                <th scope="row">
                  {s.url ? (
                    <a className="link" href={s.commit ? `${s.url}/tree/${s.commit}` : s.url} target="_blank" rel="noreferrer">{s.label}</a>
                  ) : (
                    s.label
                  )}
                  {s.commit && <span className="quiet"> {rich("at {commit}", { commit: <span key="commit" className="file">{s.commit.slice(0, 7)}</span> })}</span>}
                </th>
                <td>{access(s)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="marks">
          {["verified", "inferred", "stated", "unknown"].map((status) => (
            <div key={status} data-status={status}>
              <dt className="evidence" data-status={status}><EvidenceMark status={status} />{t(EVIDENCE[status].label)}</dt>
              <dd>{t(EVIDENCE[status].says)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  </section>
);

/** The next projects of the same branch, and the way back up the tree. */
const Siblings = ({ project: { folder, branch } }) => {
  const at = branch.projects.indexOf(folder);
  const next = [...branch.projects.slice(at + 1), ...branch.projects.slice(0, at)].slice(0, 3);
  return (
    <nav className="siblings page-width" aria-label={t("More projects")}>
      <h2 className="title-2">{t("Also in \"{branch}\"", { branch: t(branch.title) })}</h2>
      <ul>
        {next.map((name) => (
          <li key={name}><ProjectCard project={inFolder(name)} /></li>
        ))}
        <li><AllProjectsCard /></li>
      </ul>
    </nav>
  );
};

const CaseStudy = ({ content }) => {
  const [params] = useSearchParams();
  const { hash } = useLocation();
  const { project, architecture, drawing, challenges, decisions, Documentation, toc } = content;
  const wanted = params.get("tech");
  const technology = project.technologies.some((t) => t.id === wanted) ? wanted : null;
  const viewer = useViewer(architecture, drawing, { technology });
  const drawn = architecture ? viewer : null;
  const chapters = useMemo(() => inChapters(toc), [toc]);
  const groups = useMemo(() => {
    const alone = (id, title) => ({ id, title, sections: [{ id, title }] });
    return [...(architecture ? [alone("drawing", t("The drawing"))] : []), alone("brief", t("In two minutes")), ...chapters, sourcesChapter()];
  }, [chapters, architecture]);

  // The page is long and arrives in two steps: go to the asked section once it exists.
  // #demo is the address the drawing had on the previous version of this site.
  useEffect(() => {
    const id = decodeURIComponent(hash.slice(1)) || (technology ? "drawing" : "");
    goTo(document.getElementById(id === "demo" ? "drawing" : id));
  }, [project.slug]);

  return (
    <CaseProvider value={{ project, architecture, challenges, decisions, viewer }}>
      <div className="on-sheet">
        <Head project={project} viewer={drawn} />
        {drawn && <Sheet key={project.slug} viewer={drawn} project={project} loadSolids={() => loadSolids(project)} />}
      </div>
      <div className="on-page">
        <Brief project={project} />
        {chapters.length > 2 && <Chapters chapters={[...chapters, sourcesChapter()]} />}
        <div className="doc page-width">
          <SectionNav groups={groups} title={project.title} />
          <article className="doc-body">
            <Documentation components={mdxComponents} />
          </article>
        </div>
        <Sources project={project} />
        <Siblings project={project} />
      </div>
    </CaseProvider>
  );
};

const Head = ({ project, viewer }) => (
  <header className="case-head page-width">
    <div>
      <nav className="path" aria-label={t("Where you are")}>
        <ol>
          <li><Link className="link" to="/projects">{t("Projects")}</Link></li>
          <li><Link className="link" to={`/projects#${project.branch.id}`}>{t(project.branch.title)}</Link></li>
        </ol>
      </nav>
      <h1 className="title-1" style={{ "--longest": Math.max(...project.title.split(" ").map((w) => w.length)) }}>{project.title}</h1>
      <p className="lead">{project.tagline}</p>
      <Actions project={project} />
    </div>
    <TitleBlock project={project} viewer={viewer} />
  </header>
);

/** What can be shown before the details arrive: the head, and an empty board. */
const Waiting = ({ project, failed, onRetry }) => (
  <div className="on-sheet">
    <Head project={project} />
    {failed ? (
      <div className="page-width waiting" role="alert">
        <p className="lead">{t("The rest of this page did not load. Check your connection, then try again.")}</p>
        <button type="button" className="button" onClick={onRetry}>{t("Try again")}</button>
      </div>
    ) : (
      <div className="sheet-waiting" />
    )}
  </div>
);

const ProjectPage = ({ project }) => {
  const [content, setContent] = useState(() => readyCase(project));
  const [failed, setFailed] = useState(false);
  usePageTitle(aboutProject(project));
  useLight(project.light);
  const load = () => {
    if (content) return;
    let left = false;
    setFailed(false);
    loadCase(project).then(
      (value) => left || setContent(value),
      () => left || setFailed(true)
    );
    return () => {
      left = true;
    };
  };
  useEffect(load, [project]);
  return content ? <CaseStudy content={content} /> : <Waiting project={project} failed={failed} onRetry={load} />;
};

export const ProjectDetail = () => {
  const { slug } = useParams();
  const project = getProject(slug);
  usePlace(slug);
  useEffect(warmPages, []);
  if (!project) return <Navigate to="/projects" replace state={{ missing: true }} />;
  return (
    <div className="site">
      <a href="#brief" className="button skip-link">{t("Go to the summary")}</a>
      <div className="on-sheet">
        <SiteNav tone="sheet" />
      </div>
      <main>
        <ProjectPage key={slug} project={project} />
      </main>
      <ContactBand />
      <SiteFooter />
    </div>
  );
};
