import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { SourceLink, SourceList, sourceUrl } from "../../architecture-renderer/SourceLink.jsx";
import { Code } from "../../design-system/Code.jsx";
import { Evidence } from "../../design-system/Evidence.jsx";
import { Numeral } from "../../design-system/Numeral.jsx";
import { rich, t } from "../../i18n/language";
import { asset } from "../../lib/asset";
import { withUnits, withVersion } from "../../lib/words";
import { useCase } from "./CaseContext";

// What the documentation of a project (documentation.mdx) can contain, besides text. Each block
// prints something from the project's own files.

const usePart = (id) => {
  const { viewer } = useCase();
  const part = viewer.index?.part(id);
  return part && { ...part, open: () => { viewer.open(id); viewer.show(); } };
};

/** A part named in a sentence, with its number. Choosing it opens it on the drawing. */
export const Part = ({ id }) => {
  const part = usePart(id);
  if (!part) return null;
  return (
    <button type="button" className="part-inline" onClick={part.open} title={t("See it on the drawing")}>
      <Numeral n={part.n} />
      <span>{part.called}</span>
    </button>
  );
};

/** Text on the left, its proof in the margin. */
const Beside = ({ margin, children, className = "" }) => (
  <div className={`beside ${className}`}>
    <div className="beside-text">{children}</div>
    <div className="beside-margin">{margin}</div>
  </div>
);

const Proof = ({ status, evidence = [], children }) => {
  const { project } = useCase();
  return (
    <>
      <p><Evidence status={status} /></p>
      {children}
      {evidence.length > 0 && <SourceList references={evidence} sources={project.sources} />}
    </>
  );
};

export const Users = () => {
  const { project } = useCase();
  return (
    <dl className="pairs">
      {project.users.map((user) => (
        <div key={user.name}>
          <dt>{user.name}</dt>
          <dd>{user.needs}</dd>
        </div>
      ))}
    </dl>
  );
};

export const Goals = () => {
  const { project } = useCase();
  return (
    <ul>
      {project.objectives.map((goal) => (
        <li key={goal}>{goal}</li>
      ))}
    </ul>
  );
};

export const Mine = () => {
  const { role } = useCase().project;
  return (
    <>
      {role.team && <p>{role.team}</p>}
      {role.others?.length > 0 && <h3>{t("What I did")}</h3>}
      <ul>
        {role.mine.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {role.others?.length > 0 && (
        <>
          <h3>{role.othersTitle ?? t("What my teammates did")}</h3>
          <ul>
            {role.others.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      )}
    </>
  );
};

export const Decisions = ({ only }) => {
  const { decisions } = useCase();
  const list = only ? only.map((id) => decisions.find((d) => d.id === id)) : decisions;
  return (
    <div className="decisions">
      {list.map((d) => (
        <Beside key={d.id} className="decision" margin={<Proof status={d.status} evidence={d.evidence} />}>
          <h3 id={d.id}>{d.title}</h3>
          <dl className="reasons">
            <div>
              <dt>{t("The situation")}</dt>
              <dd>{d.context}</dd>
            </div>
            <div>
              <dt>{t("The decision")}</dt>
              <dd>{d.decision}</dd>
            </div>
            <div>
              <dt>{t("Why")}</dt>
              <dd>
                {d.why}
                {d.whyStatus && <span className="why-status"><Evidence status={d.whyStatus} /></span>}
              </dd>
            </div>
            <div>
              <dt>{t("What it brings and costs")}</dt>
              <dd>{d.consequences}</dd>
            </div>
          </dl>
        </Beside>
      ))}
    </div>
  );
};

/** On team projects: shows on the drawing which parts I made. A sentence of its own, with its full stop. */
export const MyParts = ({ children = t("Show my parts") }) => {
  const { viewer } = useCase();
  return (
    <span className="print:hidden">
      <button type="button" className="link" onClick={() => { if (viewer.pick?.kind !== "mine") viewer.pickMine(); viewer.show(); }}>
        {children}
      </button>
      .
    </span>
  );
};

export const FlowLinks = () => {
  const { viewer } = useCase();
  if (!viewer.index?.flows.length) return null;
  return (
    <div className="flow-links">
      <p>{t("Follow one on the drawing, step by step:")}</p>
      <ul>
        {viewer.index.flows.map((flow) => (
          <li key={flow.id}>
            <button type="button" className="link" onClick={() => { viewer.follow(flow.id); viewer.show(); }}>
              {flow.title}
            </button>
            <span className="quiet">, {t("{n} steps", { n: flow.steps.length })}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

/** The code of a challenge, with a link to the real file at the version that was read. */
const Excerpt = ({ from }) => {
  const { challenges, project } = useCase();
  const { code: excerpt, evidence } = challenges.find((c) => c.id === from);
  // The file is always one of the challenge's proofs, which says which repository it is in
  const [key] = evidence.find((e) => e.endsWith(`:${excerpt.path}`))?.split(":") ?? [Object.keys(project.sources)[0]];
  const url = sourceUrl(project.sources[key], excerpt.path);
  return (
    <Code
      lang={excerpt.lang}
      title={url ? <a className="link" href={url} target="_blank" rel="noreferrer">{excerpt.file}</a> : excerpt.file}
      aside={excerpt.note}
    >
      {excerpt.source}
    </Code>
  );
};

/** Each rule that was changed: how it was, and how it is now. */
const Changes = ({ changes }) => (
  <dl className="changes">
    {changes.map((change) => (
      <div key={change.what}>
        <dt>{change.what}</dt>
        <dd><span className="quiet">{t("Before:")}</span> {change.before}.</dd>
        <dd><span className="quiet">{t("Now:")}</span> {change.after}.</dd>
      </div>
    ))}
  </dl>
);

const Measures = ({ caption, columns, rows }) => (
  <div className="table-scroll">
    <table className="table results">
      <caption>{caption}</caption>
      <thead>
        <tr>{columns.map((name) => <th key={name} scope="col">{name}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map(([what, before, after]) => (
          <tr key={what}>
            <td>{what}</td>
            <td>{before}</td>
            <th scope="row">{after}</th>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const Challenge = ({ challenge: c, open, onToggle }) => {
  const { viewer } = useCase();
  return (
    <details className="fold challenge" id={c.id} open={open} onToggle={(e) => onToggle(e.currentTarget.open)}>
      <summary>
        <h3 className="fold-title">{c.title}</h3>
        <span className="fold-note">{c.area}</span>
      </summary>
      <Beside
        margin={
          <Proof status={c.status} evidence={c.evidence}>
            {viewer.index && c.parts?.length > 0 && (
              <p className="where">
                {c.parts.map((id) => (
                  <Part key={id} id={id} />
                ))}
              </p>
            )}
          </Proof>
        }
      >
        <p>{c.problem}</p>
        <h4>{t("Why it was hard")}</h4>
        <p>{c.difficulty}</p>
        <h4>{t("What I did")}</h4>
        <p>{c.solution}</p>
        {c.changes && <Changes changes={c.changes} />}
        {c.how && <p>{c.how}</p>}
        {c.code && <Excerpt from={c.id} />}
        {c.alternatives?.length > 0 && (
          <>
            <h4>{c.alternatives.length > 1 ? t("The other ways") : t("The other way")}</h4>
            <ul>
              {c.alternatives.map((a) => (
                <li key={a.option}>{`${a.option}. ${a.why}.`}</li>
              ))}
            </ul>
          </>
        )}
        <h4>{t("What it costs")}</h4>
        <p>{c.tradeoffs}</p>
        {c.impact && (
          <>
            <h4>{t("What changed")}</h4>
            <p>{c.impact}</p>
            {c.measures && <Measures {...c.measures} />}
          </>
        )}
      </Beside>
    </details>
  );
};

export const Challenges = () => {
  const { challenges } = useCase();
  const [open, setOpen] = useState(() => new Set([challenges[0]?.id]));
  // A link to one challenge (#id, from the text or from elsewhere) opens it
  useEffect(() => {
    const reveal = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!challenges.some((c) => c.id === id)) return;
      setOpen((now) => new Set(now).add(id));
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);
  const all = open.size === challenges.length;
  return (
    <div className="challenges">
      {challenges.length > 2 && (
        <p className="challenges-head">
          <span>{t("{n} problems I met.", { n: challenges.length })}</span>
          <button type="button" className="link" onClick={() => setOpen(new Set(all ? [] : challenges.map((c) => c.id)))}>
            {all ? t("Close all") : t("Open all")}
          </button>
        </p>
      )}
      {challenges.map((c) => (
        <Challenge
          key={c.id}
          challenge={c}
          open={open.has(c.id)}
          onToggle={(isOpen) =>
            setOpen((now) => {
              if (now.has(c.id) === isOpen) return now;
              const next = new Set(now);
              if (isOpen) next.add(c.id);
              else next.delete(c.id);
              return next;
            })
          }
        />
      ))}
    </div>
  );
};

export const ChallengeLink = ({ id }) => {
  const challenge = useCase().challenges.find((c) => c.id === id);
  return (
    <a className="link" href={`#${id}`}>
      {challenge.title}
    </a>
  );
};

/** Three columns, one row per part. On a phone each row becomes an entry of its own; the roles keep
    it a table for screen readers. */
const Listing = ({ columns, rows }) => (
  <div className="table-scroll wide">
    <table className="table listing" role="table">
      <thead role="rowgroup">
        <tr role="row">
          {columns.map((name) => (
            <th key={name} scope="col" role="columnheader">{name}</th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map(({ id, says, last }) => (
          <tr key={id} role="row">
            <th scope="row" role="rowheader"><Part id={id} /></th>
            <td role="cell">{says}</td>
            <td role="cell" data-label={columns[2]}>{last}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** Where data rests: every database and file store on the drawing. */
export const Stores = () => {
  const { viewer } = useCase();
  const stores = viewer.index.parts.filter((p) => ["database", "storage", "file"].includes(p.kind) && !(p.outside && p.kind === "external"));
  return (
    <Listing
      columns={[t("Where"), t("What it holds"), t("Made with")]}
      rows={stores.map((p) => ({
        id: p.id,
        says: p.holds?.length ? `${capital(p.holds.join(", "))}.` : p.does,
        last: <span className="quiet">{p.technologies.map(withVersion).join(", ")}</span>,
      }))}
    />
  );
};
const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** Services run by other companies, and which part speaks to them. */
export const Outside = () => {
  const { viewer } = useCase();
  const { index } = viewer;
  const callers = (id) => [...new Set([...index.into(id).map((l) => l.from), ...index.outOf(id).map((l) => l.to)])];
  return (
    <Listing
      columns={[t("Run by others"), t("What it does here"), t("Called by")]}
      rows={index.parts
        .filter((p) => p.outside)
        .map((p) => ({
          id: p.id,
          says: p.does,
          last: (
            <span className="listing-parts">
              {callers(p.id).map((id) => (
                <Part key={id} id={id} />
              ))}
            </span>
          ),
        }))}
    />
  );
};

/** How the code gets to where it runs. A real sequence, so it is numbered. */
export const Delivery = () => {
  const { architecture, project } = useCase();
  return (
    <ol className="delivery">
      {architecture.delivery.map((step) => (
        <li key={step.name}>
          <h3>{step.name}</h3>
          <p>{step.does}</p>
          {step.evidence?.length > 0 && (
            <p className="delivery-proof">
              {step.evidence.map((reference) => (
                <SourceLink key={reference} reference={reference} sources={project.sources} />
              ))}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
};

export const Results = () => {
  const { project } = useCase();
  const { results } = project;
  return (
    <>
      <p>{results.intro}</p>
      <div className="table-scroll">
        <table className="table results">
          <thead>
            <tr>
              <th scope="col">{t("What was measured")}</th>
              <th scope="col">{t("Before")}</th>
              <th scope="col">{t("After")}</th>
            </tr>
          </thead>
          <tbody>
            {results.rows.map((row) => (
              <tr key={row.what}>
                <td>{row.what}</td>
                <td>{withUnits(row.before)}</td>
                <th scope="row">{withUnits(row.after)}</th>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {results.source && (
        <p className="source-line">
          {rich("Written in {source}", { source: <SourceLink key="source" reference={results.source} sources={project.sources} long inText /> })}
        </p>
      )}
    </>
  );
};

export const Lessons = () => (
  <ul>
    {useCase().project.lessons.map((lesson) => (
      <li key={lesson}>{lesson}</li>
    ))}
  </ul>
);

export const Limits = () => (
  <>
    <h3>{t("What does not work, or not yet")}</h3>
    <ul className="penciled">
      {useCase().project.limitations.map((limit) => (
        <li key={limit}>{limit}</li>
      ))}
    </ul>
  </>
);

export const Improvements = () => (
  <>
    <h3>{t("What I would do next. None of this is built")}</h3>
    <ul>
      {useCase().project.improvements.map((improvement) => (
        <li key={improvement}>{improvement}</li>
      ))}
    </ul>
  </>
);

export const Gallery = () => {
  const { project } = useCase();
  const [shown, setShown] = useState(null);
  const dialog = useRef(null);
  const pictures = project.gallery ?? [];
  useEffect(() => {
    if (shown !== null) dialog.current?.showModal();
  }, [shown]);
  return (
    <div className="gallery">
      {pictures.map((picture, i) => (
        <figure key={picture.src}>
          <button type="button" onClick={() => setShown(i)} aria-label={t("Enlarge: {picture}", { picture: picture.alt ?? picture.caption })}>
            <img src={asset(picture.src)} alt={picture.alt ?? picture.caption} loading="lazy" decoding="async" />
          </button>
          {picture.caption && <figcaption>{picture.caption}</figcaption>}
        </figure>
      ))}
      {shown !== null && (
        <dialog ref={dialog} className="viewer-dialog" onClose={() => setShown(null)} onClick={(e) => e.target === e.currentTarget && dialog.current.close()} aria-label={pictures[shown].caption ?? pictures[shown].alt}>
          <img src={asset(pictures[shown].src)} alt={pictures[shown].alt ?? pictures[shown].caption} />
          <div className="viewer-dialog-bar">
            <p>{pictures[shown].caption}</p>
            <button type="button" className="button" onClick={() => dialog.current.close()}>{t("Close")}</button>
          </div>
        </dialog>
      )}
    </div>
  );
};

/** Markdown's own elements. Everything else keeps its plain tag, styled by `.doc-body`. */
export const mdxComponents = {
  Users, Goals, Mine, Decisions, Part, MyParts, FlowLinks, Gallery, Challenges, ChallengeLink, Stores, Outside, Delivery, Results, Lessons, Limits, Improvements,
  a: ({ href, children }) =>
    href.startsWith("/") ? (
      <Link className="link" to={href}>{children}</Link>
    ) : (
      <a className="link" href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}>{children}</a>
    ),
  table: ({ children }) => (
    <div className="table-scroll">
      <table className="table">{children}</table>
    </div>
  ),
  pre: ({ children }) => {
    const { children: source, "data-title": title, "data-lang": lang } = children.props;
    return <Code title={title} lang={lang}>{source}</Code>;
  },
};
