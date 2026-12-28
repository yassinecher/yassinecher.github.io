import { useEffect, useRef, useState } from "react";
import { t } from "../../i18n/language";

// The menu of a case study: its chapters, and the sections of the one you are in. It stays beside
// the text; on a phone it is one line at the top that opens.

/**
 * The section on screen: the last heading that has passed the upper third of the window. The browser
 * says when one passes it. Asking for their positions would lay out the whole text, which is not
 * done until you get near it (pages.css).
 */
export const useSpy = (ids) => {
  const [current, setCurrent] = useState(ids[0]);
  useEffect(() => {
    const passed = new Set();
    const line = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) isIntersecting ? passed.add(target.id) : passed.delete(target.id);
        setCurrent(ids.findLast((id) => passed.has(id)) ?? ids[0]);
      },
      { rootMargin: "1000000px 0px -70% 0px" } // from the top of the page to that line
    );
    for (const id of ids) {
      const heading = document.getElementById(id);
      if (heading) line.observe(heading);
    }
    return () => line.disconnect();
  }, [ids.join()]);
  return current;
};

/** `groups`: [{ id, title, sections: [{ id, title }] }]. A group with one section is a plain link. */
export const SectionNav = ({ groups, title }) => {
  const current = useSpy(groups.flatMap((g) => g.sections.map((s) => s.id)));
  const group = groups.find((g) => g.sections.some((s) => s.id === current)) ?? groups[0];
  const section = group.sections.find((s) => s.id === current) ?? group.sections[0];
  const fold = useRef(null);
  const close = () => fold.current && (fold.current.open = false);
  const list = (all) => (
    <ul>
      {groups.map((g) => (
        <li key={g.id} data-now={g === group || undefined}>
          <a href={`#${g.sections[0].id}`} aria-current={g === group && g.sections.length === 1 ? "location" : undefined} onClick={close}>{g.title}</a>
          {g.sections.length > 1 && (all || g === group) && (
            <ul>
              {g.sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} aria-current={s === section ? "location" : undefined} onClick={close}>{s.title}</a>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <nav className="section-nav" aria-label={t("Sections of {title}", { title })}>
        {list(false)}
      </nav>
      <details ref={fold} className="section-fold">
        <summary>
          <span className="quiet">{group.sections.length > 1 ? group.title : title}</span> {section.title}
        </summary>
        <nav aria-label={t("Sections of {title}", { title })}>{list(true)}</nav>
      </details>
    </>
  );
};
