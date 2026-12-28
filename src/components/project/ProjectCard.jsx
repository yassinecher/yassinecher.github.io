import { Link } from "react-router-dom";
import { Thumbnail } from "../../architecture-renderer/Thumbnail";
import { Emblem } from "../../design-system/Emblem";
import { Evidence } from "../../design-system/Evidence";
import { msg, t } from "../../i18n/language";
import { warm } from "../../lib/warm";
import { inWords, inside } from "../../lib/words";
import { projects } from "../../projects";
import { emblems, objects } from "../../projects/emblems";
import { branches } from "../../projects/tree";

const LEVEL = {
  source: ["verified", msg("Drawn from the source code")],
  partial: ["inferred", msg("Part of the source code is missing")],
  stated: ["stated", msg("From my CV, no code to read")],
};

/**
 * A project as a card, in its own light: the colour of the board on its page.
 * With `thumb` it is a large one, and shows its drawing. A `large` one without a drawing shows its
 * object in that place. `brief`: only what it is.
 */
export const ProjectCard = ({ project: p, thumb = null, large = !!thumb, brief = false, technology = null }) => {
  const [status, words] = LEVEL[p.level];
  const asked = p.technologies.find((t) => t.id === technology);
  const to = `/projects/${p.slug}${asked && p.drawn ? `?tech=${technology}` : ""}`;
  return (
    <article className="card project-card on-sheet" data-size={thumb ? "drawing" : large ? "object" : undefined} data-light="" style={{ "--light": p.light }} {...warm(p)}>
      <Emblem of={emblems[p.folder]} />
      <div className="card-name">
        <h3 className="title-3">
          <Link to={to} className="card-link">{p.title}</Link>
        </h3>
        <p className="quiet">{[p.year, !brief && (p.year ? inside(p.role.title) : p.role.title)].filter(Boolean).join(", ")}</p>
      </div>
      <p className="card-says">{p.tagline}</p>
      {thumb && <Thumbnail thumb={thumb} technology={technology} />}
      {!brief && <p className="card-proof"><Evidence status={status}>{t(words)}</Evidence></p>}
    </article>
  );
};

/** The way up the tree, as a card. */
export const AllProjectsCard = () => (
  <div className="card all-card">
    <h3 className="title-3"><Link to="/projects" className="card-link">{t("All the projects")}</Link></h3>
    <p className="quiet">{t("{n} projects in {branches} branches", { n: projects.length, branches: inside(inWords(branches.length)) })}</p>
    <Emblem of={objects.binders} />
  </div>
);
