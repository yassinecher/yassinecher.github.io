import { Emblem } from "../../design-system/Emblem";
import { t } from "../../i18n/language";
import { objects } from "../../projects/emblems";

// The chapters of a case study as cards, in the order they are read, each with its sections under it.
export const Chapters = ({ chapters }) => (
  <nav className="chapters page-width" aria-label={t("Chapters")}>
    <ol style={{ "--count": chapters.length }}>
      {chapters.map(({ id, title, object, sections }, i) => (
        <li key={id}>
          <div className="card chapter-card">
            <span className="card-tag">{i + 1}</span>
            <a href={`#${sections[0].id}`} className="card-link title-3">{title}</a>
            <Emblem of={objects[object]} />
          </div>
          {(sections.length > 1 || sections[0].title !== title) && (
            <ul>
              {sections.map((s) => (
                <li key={s.id}><a href={`#${s.id}`} className="link">{s.title}</a></li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ol>
  </nav>
);
