import { useSetAtom } from "jotai";
import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Emblem } from "../../design-system/Emblem";
import { LANGUAGES, inLanguage, language, msg, t } from "../../i18n/language";
import { isMuted, setMuted, subscribeSound } from "../../lib/sound";
import { useLights } from "../../lib/theme";
import { useInBrowser } from "../../lib/useMedia";
import { inWords, inside } from "../../lib/words";
import { objects } from "../../projects/emblems";
import { branches, order } from "../../projects/tree";
import { homeSectionAtom } from "../../state";

// The home page sections, in order. The camera in the room has one stop for each (scene/Scene.jsx).
export const SECTIONS = [
  { id: "intro", label: msg("Start") },
  { id: "work", label: msg("Selected projects") },
  { id: "experience", label: msg("Experience") },
  { id: "skills", label: msg("Skills") },
  { id: "contact", label: msg("Contact") },
];
export const sectionIndex = (id) => SECTIONS.findIndex((s) => s.id === id);

export const useGoHome = () => {
  const navigate = useNavigate();
  const setHomeSection = useSetAtom(homeSectionAtom);
  return (id = "intro") => {
    setHomeSection({ index: sectionIndex(id), at: Date.now() });
    navigate("/");
  };
};

// Sound on or off for the room (the guitar, the TV)
const SoundToggle = () => {
  const muted = useSyncExternalStore(subscribeSound, isMuted, () => false);
  const label = muted ? t("Turn the sound on") : t("Turn the sound off");
  return (
    <button type="button" className="icon-button" onClick={() => setMuted(!muted)} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M11 5 6 9H2v6h4l5 4V5z" />
        {muted ? <path d="m22 9-6 6m0-6 6 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />}
      </svg>
    </button>
  );
};

// Daylight or evening: the lamp of the room, for the whole site
const LightSwitch = () => {
  const { evening: isEvening, toggle } = useLights();
  const evening = useInBrowser() && isEvening; // the build does not know what time it is
  const label = evening ? t("Switch to daylight") : t("Switch to the evening lights");
  return (
    <button type="button" className="icon-button" onClick={toggle} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {evening ? (
          <path d="M12 3v2m0 14v2M5.6 5.6 7 7m10 10 1.4 1.4M3 12h2m14 0h2M5.6 18.4 7 17M17 7l1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z" />
        ) : (
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
        )}
      </svg>
    </button>
  );
};

/** The section you are reading. It has the same id in the other language. */
const reading = (active) => (window.scrollY < 200 ? "" : active ?? document.querySelector('.section-nav [aria-current="location"]')?.hash.slice(1) ?? "");

// The same page in the other language: another document, so a plain link and not one of the router
const LanguageSwitch = ({ active }) => {
  const { pathname, search, hash } = useLocation();
  const here = useInBrowser(); // the build knows the address, not what follows it
  const other = language() === "fr" ? "en" : "fr";
  const to = inLanguage(pathname, other);
  const follow = (e) => {
    const section = pathname === "/projects" ? "" : reading(active);
    if (section) e.currentTarget.href = `${to}${search}#${section}`;
  };
  return (
    <a className="language" href={here ? to + search + hash : to} lang={other} hrefLang={other} onClick={follow}>
      {LANGUAGES[other].name}
    </a>
  );
};

// Three parts joined together: a Y, and a small tree
const Mark = () => (
  <svg className="site-mark" viewBox="0 0 50 46" aria-hidden="true">
    <path d="M10 8 25 23 40 8M25 23v15" />
    <rect width="20" height="16" rx="4" />
    <rect x="30" width="20" height="16" rx="4" />
    <rect className="lamp" x="15" y="30" width="20" height="16" rx="4" />
  </svg>
);

/** The whole site as a tree of large cards, for a phone. */
const Menu = ({ jump, close, children }) => {
  // The page behind stays where it is, and out of reach of the keyboard
  useLayoutEffect(() => {
    const root = document.documentElement;
    const behind = document.querySelectorAll("main, .room, .contact-band, .site-footer");
    root.style.overflow = "hidden";
    for (const element of behind) element.inert = true;
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      for (const element of behind) element.inert = false;
      window.removeEventListener("keydown", onKey);
    };
  }, []);
  return (
    <nav className="site-menu" aria-label={t("Site")}>
      <ul>
        <li>
          <Link to="/projects" className="card menu-card" onClick={close}>
            <strong className="title-3">{t("Projects")}</strong>
            <span className="quiet">{t("{n} projects in {branches} branches", { n: order.length, branches: inside(inWords(branches.length)) })}</span>
            <Emblem of={objects.binders} eager />
          </Link>
          <ul className="menu-branches">
            {branches.map((branch) => (
              <li key={branch.id}>
                <Link to={`/projects#${branch.id}`} className="card menu-card" onClick={close}>
                  <strong>{t(branch.title)}</strong>
                  <Emblem of={objects[branch.object]} eager />
                </Link>
              </li>
            ))}
          </ul>
        </li>
        <li>
          <button type="button" className="card menu-card" onClick={() => jump("experience")}>
            <strong className="title-3">{t("About me")}</strong>
            <span className="quiet">{t("Experience, studies and skills")}</span>
            <Emblem of={objects.person} eager />
          </button>
        </li>
        <li>
          <button type="button" className="card menu-card" onClick={() => jump("contact")}>
            <strong className="title-3">{t("Contact")}</strong>
            <span className="quiet">{t("Write to me")}</span>
            <Emblem of={objects.mailbox} eager />
          </button>
        </li>
      </ul>
      {children}
    </nav>
  );
};

/**
 * One header for the whole site.
 * tone: "sheet" on a coloured board, "page" on plain ground, "room" over the 3D room (it then stays
 * in view, `active` is the section on screen and `onJump` scrolls to one).
 */
export const SiteNav = ({ tone = "page", active = null, onJump }) => {
  const goHome = useGoHome();
  const { pathname, hash } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const room = tone === "room";
  const jump = (id) => {
    flushSync(() => setOpen(false)); // the page can scroll again
    (onJump ?? goHome)(id);
  };
  useEffect(() => {
    if (!room) return;
    // Read once per frame at most, not on every scroll event
    let frame = 0;
    const read = () => {
      frame = 0;
      setScrolled(window.scrollY > 12);
    };
    const onScroll = () => (frame ||= requestAnimationFrame(read));
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [room]);
  useEffect(() => setOpen(false), [pathname, hash]);

  const about = active === "experience" || active === "skills";
  const switches = (
    <div className="site-switches">
      <LanguageSwitch active={active} />
      {room && <SoundToggle />}
      <LightSwitch />
    </div>
  );
  return (
    <header className={`site-nav ${tone === "sheet" && !open ? "" : "on-page"}`} data-tone={tone} data-scrolled={scrolled || undefined} data-open={open || undefined}>
      <div className="page-width site-nav-row">
        <button type="button" className="site-name" onClick={() => jump("intro")}><Mark />Yassine Cherni</button>
        <nav className="site-links max-md:hidden" aria-label={t("Site")}>
          <Link to="/projects" aria-current={pathname === "/projects" ? "page" : active === "work" ? "true" : undefined}>{t("Projects")}</Link>
          <button type="button" className="nav-link" aria-current={about ? "true" : undefined} onClick={() => jump("experience")}>{t("About me")}</button>
          <button type="button" className="nav-link" aria-current={active === "contact" ? "true" : undefined} onClick={() => jump("contact")}>{t("Contact")}</button>
        </nav>
        <div className="max-md:hidden">{switches}</div>
        <button type="button" className="menu-button md:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? t("Close") : t("Menu")}
        </button>
      </div>
      {open && <Menu jump={jump} close={() => setOpen(false)}>{switches}</Menu>}
    </header>
  );
};
