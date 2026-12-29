import { ValidationError, useForm } from "@formspree/react";
import { useAtom, useSetAtom } from "jotai";
import Lenis from "lenis";
import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { MoodMarks } from "../components/MoodMarks";
import { RoomFx } from "../components/RoomFx";
import { AllProjectsCard, ProjectCard } from "../components/project/ProjectCard";
import { SECTIONS, SiteNav, sectionIndex } from "../components/site/Nav";
import { education, experience, languages, profile, stack } from "../data/profile";
import { nameOf } from "../data/technologies";
import { msg, named, rich, t } from "../i18n/language";
import { useLight } from "../lib/light";
import { usePlace } from "../lib/place";
import { sceneEveningAtom, useLights } from "../lib/theme";
import { aboutSite } from "../lib/titles";
import { tunisTime } from "../lib/tunis";
import { cvUrl } from "../lib/cv";
import { useMedia } from "../lib/useMedia";
import { usePageTitle } from "../lib/usePageTitle";
import { warmPages } from "../lib/warm";
import { featured, projectsUsing } from "../projects";
import { thumbOf } from "../projects/thumbs";
import { fetchRoom } from "../scene/files";
import { homeSectionAtom } from "../state";

// The 3D engine and the room come after the text: the page can be read while they are on their way
const HomeRoom = lazy(() => import("../scene/HomeRoom"));

// Where each section is in the page, and its stop for the camera (scene/Scene.jsx)
const WORK = sectionIndex("work");
const CONTACT = sectionIndex("contact");

// The light each section is read in: its colours follow (design-system/tokens.css). Among the
// projects it is the light of the one you point at.
const LIGHTS = { intro: "#8f3a1c", experience: "#6d4d10", skills: "#8c2f4d", contact: "#4d3a63" };

// What he says (in the note by his head) for each mood
const MOOD_LINES = {
  interested: msg("go on…"),
  love: msg("thanks! talk soon"),
  upset: msg("hmm, that didn't send"),
  annoyed: msg("just a sec, compiling…"),
  startled: msg("one moment!"),
  reading: msg("reading along…"),
  greeting: msg("hi, I'm Yassine!"),
};
// Hovering him while he works, and poking him (a click)
const ANNOYED_LINES = [msg("just a sec, compiling…"), msg("after this commit…"), msg("deep in a bug, one sec")];
// Arriving at contact: the first time, then coming back
const GREETINGS = [msg("hi, I'm Yassine!"), msg("hey, welcome back"), msg("good to see you again")];
// Clicking him while he's facing you: he's all yours, never "one moment"
const FRIENDLY = [msg("hey! I'm listening"), msg("yes? go ahead"), msg("I'm all yours"), msg("ask me anything")];
const STARTLED_LINES = [msg("one moment!"), msg("be right with you"), msg("just finishing this")];
// Showing a project: something true about it, from the project data
const excitedLine = (project, count) => {
  const live = project.links.some((link) => /live/i.test(link.label));
  const [first, second] = project.technologies;
  const lines = [live ? t("it's live, go try it") : null, t("{some} and {last}", { some: first.name, last: second.name }), t("ask me about this one")];
  const usable = lines.filter(Boolean);
  return usable[count % usable.length];
};

// ---------------------------------------------------------------------------------------------

// Below this width the room gets its own panel above the text (home.css has the same limit)
const PHONE = "(max-width: 63.9375rem)";

// A small note while the room is on its way; the room fades in once it has been drawn
const RoomLoader = ({ barRef, done }) => (
  <div aria-hidden className="room-loader" data-done={done}>
    <span>{t("Setting up the room")}</span>
    <span ref={barRef} className="room-loader-bar" />
  </div>
);

// Without WebGL (switched off, or a very old machine) the picture of the room stays, and the rest of
// the page does not depend on it
class RoomBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

// ---------------------------------------------------------------------------------------------

// Only the text column takes the pointer: the rest of the screen is the room, which you can hover
// and click (him, the monitor, the TV...). On phones a section is a band of its own colour.
const Section = ({ id, refs, light = LIGHTS[id], children }) => (
  <section ref={(el) => (refs.current[sectionIndex(id)] = el)} id={id} className="home-section on-page" data-light="" style={{ "--light": light }}>
    <div className="page-width">
      <div className="home-column">{children}</div>
    </div>
  </section>
);

const Intro = ({ onJump }) => {
  const to = (id) => (e) => {
    e.preventDefault();
    onJump(id);
  };
  return (
    <>
      <h1 className="title-1 home-name">Yassine Cherni</h1>
      <p className="lead">
        {t("I'm a full-stack software engineer in Tunisia. I build whole systems: the services, their databases, the web applications and the pipelines that ship them.")}
      </p>
      <div className="actions">
        <a className="button" href="#work" onClick={to("work")}>{t("See my projects")}</a>
        <a className="link" href="#contact" onClick={to("contact")}>{t("Write to me")}</a>
      </div>
      <p className="read home-second">{t("Two of them are online today: a platform for a startup incubator, and a coach for job interviews. Open any project to see how it works inside, the problems I solved and why I chose each solution.")}</p>
    </>
  );
};

// The card you point at, or reach with the keyboard, shows on the monitor. On a phone it is the one
// in the middle of the page (Home).
const Work = ({ cards, selected, setSelected }) => (
  <>
    <h2 className="title-2">{t("Selected projects")}</h2>
    <p className="home-hint">{t("The one that is lit is on my monitor.")}</p>
    <ol className="picks">
      {featured.map((project, i) => (
        <li
          key={project.slug}
          ref={(el) => (cards.current[i] = el)}
          data-on={i === selected || undefined}
          onPointerEnter={(e) => e.pointerType === "mouse" && setSelected(i)}
          onFocus={() => setSelected(i)}
        >
          <ProjectCard project={project} brief />
        </li>
      ))}
      <li className="picks-all"><AllProjectsCard /></li>
    </ol>
  </>
);

const Dated = ({ items }) => (
  <ol className="dated">
    {items.map((item) => (
      <li key={item.title + item.period}>
        <span className="quiet">{named(item.period)}</span>
        <div>
          <h3>{t(item.title)}</h3>
          <p className="quiet">{named(item.org)}</p>
          {item.text && <p className="dated-text">{t(item.text)}</p>}
          {item.project && (
            <Link to={`/projects/${item.project}`} className="link print:hidden">{t("See what I built")}</Link>
          )}
        </div>
      </li>
    ))}
  </ol>
);

const Experience = () => (
  <>
    <h2 className="title-2">{t("Experience")}</h2>
    <Dated items={experience} />
    <h2 className="title-3 home-sub">{t("Studies")}</h2>
    <Dated items={education} />
  </>
);

const Skills = () => (
  <>
    <h2 className="title-2">{t("What I work with")}</h2>
    <p className="home-hint">{t("Each name opens the projects that use it, with the parts it makes marked on their drawings.")}</p>
    <dl className="skills">
      {stack.map((group) => (
        <div key={group.group}>
          <dt>{t(group.group)}</dt>
          <dd>
            {group.items.map((id) =>
              projectsUsing(id).length ? (
                <Link key={id} className="link" to={`/projects?tech=${id}`}>{nameOf(id)}</Link>
              ) : (
                <span key={id}>{nameOf(id)}</span>
              )
            )}
          </dd>
        </div>
      ))}
      <div>
        <dt>{t("I speak")}</dt>
        <dd>{languages.map((l) => <span key={l.name}>{t(l.name)} ({named(l.level)})</span>)}</dd>
      </div>
    </dl>
  </>
);

const useTunisTime = () => {
  const [time, setTime] = useState(null); // (not the hour of the build)
  useEffect(() => {
    const read = () => setTime(tunisTime());
    read();
    const id = setInterval(read, 15000);
    return () => clearInterval(id);
  }, []);
  return time;
};

const Contact = ({ mailRef, feel }) => {
  const [state, handleSubmit] = useForm("mgegpwwl");
  const [copied, setCopied] = useState(false);
  // Shown a moment after a failed send, once he's had his "oh no"
  const [failed, setFailed] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };
  // Mirror the form onto the monitor in the room. While you write he's busy with it: back to his
  // monitor, reading it as it lands there. When you pause he turns to you with a word: your name
  // once you've written it, your address, a long message.
  const pause = useRef(0);
  useEffect(() => () => clearTimeout(pause.current), []);
  const react = (key, value) => {
    let line = t("go on…");
    if (key === "name") {
      const first = value.trim().split(/\s+/)[0].slice(0, 16);
      line = first.length > 1 ? t("nice to meet you, {name}!", { name: first }) : t("and your name is…?");
    }
    if (key === "email") line = value.includes("@") ? t("got it, I'll reply there") : t("and your email?");
    if (key === "message") line = value.length > 140 ? t("tell me more, I'm all ears") : t("sounds interesting");
    feel("interested", 3200, { look: true, line });
  };
  const mirror = (key) => (e) => {
    const value = e.target.value;
    mailRef.current[key] = value;
    feel("reading", 2000);
    clearTimeout(pause.current);
    pause.current = setTimeout(() => react(key, value), 2000);
  };
  useEffect(() => {
    mailRef.current.sent = state.succeeded;
    // It landed: he turns around, all smiles
    if (state.succeeded) feel("love", 7500, { look: true });
  }, [state.succeeded]);
  // It didn't go through: he's upset for a moment, then the page says where to write instead
  useEffect(() => {
    if (!state.errors || state.submitting) return;
    mailRef.current.failed = true;
    feel("upset", 6500, { look: true });
    const id = setTimeout(() => setFailed(true), 1500);
    return () => clearTimeout(id);
  }, [state.errors, state.submitting]);
  const submit = (e) => {
    clearTimeout(pause.current);
    setFailed(false);
    mailRef.current.failed = false;
    handleSubmit(e);
  };
  // The visitor's message, ready to go in their own mail app
  const draft = () => {
    const { name, email, message } = mailRef.current;
    const body = [message, [name, email].filter(Boolean).join("\n")].filter(Boolean).join("\n\n");
    return `mailto:${profile.email}?subject=${encodeURIComponent(t("Hello from your portfolio"))}&body=${encodeURIComponent(body)}`;
  };
  const time = useTunisTime();
  const Field = (name, label, props = {}) => {
    const Tag = props.rows ? "textarea" : "input";
    return (
      <label className={props.rows ? "field field-wide" : "field"}>
        <span>{label}</span>
        <Tag name={name} required onChange={mirror(name)} {...props} />
      </label>
    );
  };

  return (
    <>
      <h2 className="title-2">{t("Write to me")}</h2>
      <p className="read home-second">
        {t("About a full-stack role, a project, or one of these systems. What you write appears on my monitor as you type.")}
      </p>
      {state.succeeded ? (
        <p className="lead contact-done" role="status">{t("Thank you. It just landed on my screen, and I will answer soon.")}</p>
      ) : (
        // (the address is for a visitor who sends it before the application has arrived)
        <form onSubmit={submit} action="https://formspree.io/f/mgegpwwl" method="POST" className="contact-form">
          {Field("name", t("Your name"), { autoComplete: "name" })}
          {Field("email", t("Your e-mail"), { type: "email", autoComplete: "email" })}
          {Field("message", t("Your message"), { rows: 4 })}
          <ValidationError className="field-wide contact-error" errors={state.errors} />
          {failed && (
            <div role="alert" className="field-wide contact-failed">
              <p className="title-3">{t("Your message was not sent")}</p>
              <p>
                {rich("Nothing is lost. Send it straight to {address}: it is already written.", {
                  address: <a key="address" href={`mailto:${profile.email}`} className="link">{profile.email}</a>,
                })}
              </p>
              <div className="actions">
                <a href={draft()} className="button button-line">{t("Open it in my mail app")}</a>
                <button type="button" onClick={copy} className="link">{copied ? t("Address copied") : t("Copy the address")}</button>
              </div>
            </div>
          )}
          <button disabled={state.submitting} className="button">
            {state.submitting ? t("Sending…") : failed ? t("Send it again") : t("Send")}
          </button>
        </form>
      )}
      <dl className="skills contact-ways-list">
        <div>
          <dt>{t("E-mail")}</dt>
          <dd>
            <a href={`mailto:${profile.email}`} className="link">{profile.email}</a>
            <button type="button" onClick={copy} className="link print:hidden">{copied ? t("Copied") : t("Copy")}</button>
          </dd>
        </div>
        <div>
          <dt>{t("Phone")}</dt>
          <dd>
            <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="link">{profile.phone}</a>
            {time && <span className="quiet">{t("it is {time} here", { time })}</span>}
          </dd>
        </div>
        <div>
          <dt>{t("Elsewhere")}</dt>
          <dd>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="link">LinkedIn</a>
            <a href={profile.github} target="_blank" rel="noreferrer" className="link">GitHub</a>
            {cvUrl && <a href={cvUrl} download className="link">{t("Download my CV")}</a>}
          </dd>
        </div>
      </dl>
      <p className="quiet credit">
        {rich("The room and its baked light come from {source}.", {
          source: <a key="source" href="https://github.com/brunosimon/my-room-in-3d" target="_blank" rel="noreferrer" className="link">Bruno Simon's My Room in 3D</a>,
        })}{" "}
        <Link to="/projects/portfolio-3d" className="link">{t("How I built the rest")}</Link>.
      </p>
    </>
  );
};

// ---------------------------------------------------------------------------------------------

export const Home = () => {
  usePageTitle(aboutSite());
  usePlace();
  const [requested, setRequested] = useAtom(homeSectionAtom);
  const sectionEls = useRef([]);
  const cardEls = useRef([]);
  const progressRef = useRef(0);
  // On a phone the room's panel slides under the header as you start to read: how much of it is
  // hidden, how much can be, and where its top is in the window (pixels)
  const panelEl = useRef(null);
  const panelRef = useRef({ hidden: 0, most: 0, top: 0 });
  const nightRef = useRef(0);
  // What the monitor shows: { project } in the work section, { mail } (the contact form) in contact
  const screenRef = useRef({});
  const mailRef = useRef({ name: "", email: "", message: "" });
  const pointerRef = useRef({ x: 0, y: 0 });
  // Last time the visitor did something (plus the intro), for the adaptive frame rate
  const activityRef = useRef(performance.now() + 5000);
  // The avatar turns around to look at you: while hovered, or until `until` (ms timestamp)
  const attentionRef = useRef({ value: 0, until: 0, hold: false });
  // How he feels, until `until`: excited (a project picked), interested (you're writing to him),
  // love (your message arrived) or upset (it didn't). SeatRig eases the weights.
  const moodRef = useRef({
    name: null,
    until: 0,
    at: 0,
    weights: { excited: 0, interested: 0, love: 0, upset: 0, annoyed: 0, startled: 0, reading: 0, greeting: 0 },
  });
  const pokes = useRef({ hover: 0, click: 0, hello: 0 });
  // The coffee mug: a click asks for a sip; `active` while he's drinking (Avatar)
  const coffeeRef = useRef({ request: false, active: false });
  const [mood, setMood] = useState(null); // the little drawings next to his head
  const moodTimers = useRef([]);
  const [active, setActive] = useState(0);
  const phone = useMedia(PHONE);
  const [touched, setTouched] = useState(false); // the phone hint goes once the room's been tapped
  const { evening, toggle: toggleEvening } = useLights();
  const setSceneEvening = useSetAtom(sceneEveningAtom);
  const [sceneReady, setSceneReady] = useState(false); // the room has been drawn
  const [sceneFailed, setSceneFailed] = useState(false);
  const [still, setStill] = useState(true); // its picture, until the room covers it
  const [roomComes, setRoomComes] = useState(false);
  const loaderBar = useRef(null);
  const lenisRef = useRef(null);
  const [selected, setSelected] = useState(0);
  const lights = SECTIONS.map(({ id }) => LIGHTS[id] ?? featured[selected].light);
  useLight(lights[active]);

  // What covers the top of the text when you read: the header and the room on a phone, nothing on a
  // wide screen
  const covered = () => (panelRef.current.most ? panelRef.current.top + panelRef.current.hidden - panelRef.current.most + panelEl.current.offsetHeight : 0);
  const jump = (id, { instant = false } = {}) => {
    const el = sectionEls.current[sectionIndex(id)];
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - covered();
    if (lenisRef.current && !instant) lenisRef.current.scrollTo(top, { duration: 1.6 });
    else window.scrollTo({ top, behavior: instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };

  // Inertial smooth scrolling (skipped for reduced motion and touch, which scroll natively)
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || window.matchMedia("(pointer: coarse)").matches) return;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
    lenisRef.current = lenis;
    let frame;
    const raf = (time) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // The text is on the screen: now the room, its files beside the 3D engine and not after it
  useEffect(() => {
    fetchRoom(evening, (done) => loaderBar.current?.style.setProperty("--done", done));
    setRoomComes(true);
  }, []);

  // Then the other pages, which are light
  useEffect(() => {
    if (!sceneReady) return;
    warmPages();
    const id = setTimeout(() => setStill(false), 800); // (it fades in: home.css)
    return () => clearTimeout(id);
  }, [sceneReady]);

  // Scroll position → camera progress (a float across sections), the active section and, on a
  // phone, the project on the monitor. Positions are measured only when the layout changes: reading
  // them on every scroll event, right after the 3D loop has moved things on the page, forced a
  // synchronous layout and dropped frames.
  useEffect(() => {
    let sections = [];
    let cards = [];
    let line = 0; // where the text begins to be readable, from the top of the window
    let view = window.innerHeight; // and how much of it is
    const middle = (el) => {
      const box = el.getBoundingClientRect();
      return box.top + window.scrollY + box.height / 2;
    };
    const measure = () => {
      const panel = panelRef.current;
      const box = panelEl.current.getBoundingClientRect();
      const header = phone ? document.querySelector(".site-nav-row").offsetHeight : 0;
      panel.most = phone ? header - parseFloat(getComputedStyle(panelEl.current).top) : 0;
      panel.header = header;
      line = phone ? header + box.height - panel.most : 0;
      view = window.innerHeight - line;
      sections = sectionEls.current.map((el) => el && { top: el.getBoundingClientRect().top + window.scrollY, height: el.offsetHeight });
      cards = phone ? cardEls.current.map((el) => el && middle(el)) : [];
    };
    const onScroll = () => {
      activityRef.current = performance.now();
      const panel = panelRef.current;
      panel.hidden = Math.min(Math.max(window.scrollY, 0), panel.most);
      panel.top = panel.header - panel.hidden;
      const y = window.scrollY + line;
      let p = 0;
      let current = 0;
      sections.forEach((s, i) => {
        if (!s) return;
        // The camera stays at its stop while you read, and goes to the next one with the end of the
        // section
        const end = Math.min(s.height, view);
        if (y >= s.top - 1) p = i + Math.min(1, Math.max(0, (y - s.top - s.height + end) / end));
        if (y + view * 0.5 >= s.top) current = i;
      });
      progressRef.current = Math.min(p, sections.length - 1);
      setActive(current);
      if (current === WORK && cards.length) {
        const away = cards.map((at) => Math.abs(at - y - view * 0.4));
        setSelected(away.indexOf(Math.min(...away)));
      }
    };
    const relayout = () => {
      if (!panelEl.current) return; // on the way out
      measure();
      onScroll();
    };
    relayout();
    // From "About me" or "Contact" on another page: land on that section
    if (requested.index > 0) {
      jump(SECTIONS[requested.index].id, { instant: true });
      setRequested({ index: 0, at: 0 });
    }
    const observer = new ResizeObserver(relayout);
    sectionEls.current.forEach((el) => el && observer.observe(el));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", relayout);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", relayout);
    };
  }, [phone]);

  useEffect(() => {
    const tip = document.getElementById("room-tip");
    const onMove = (e) => {
      activityRef.current = performance.now();
      pointerRef.current.x = e.clientX / window.innerWidth - 0.5;
      pointerRef.current.y = e.pointerType === "touch" ? 0 : e.clientY / window.innerHeight - 0.5;
      if (tip && e.pointerType !== "touch") tip.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 18}px)`;
    };
    // A finger lifted: the room drifts back to where it was
    const onUp = (e) => {
      if (e.pointerType !== "touch") return;
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  // The camera goes on, or the page does, and the pointer stays: it is not on that thing any more
  useEffect(() => {
    const tip = document.getElementById("room-tip");
    return () => {
      tip.dataset.show = "false";
      document.body.style.cursor = "";
    };
  }, [active]);

  // The room, and the whole site with it, goes to evening light in the contact section (unless
  // the switch says otherwise, see lib/theme.js)
  useEffect(() => setSceneEvening(active === CONTACT), [active]);
  useEffect(() => () => setSceneEvening(false), []);

  const feel = useCallback((name, ms, { look = false, line = MOOD_LINES[name] && t(MOOD_LINES[name]) } = {}) => {
    const now = performance.now();
    const m = moodRef.current;
    if (m.name !== name || now > m.until) m.at = now; // a new feeling starts over; the same one lasts longer
    m.name = name;
    m.until = now + ms;
    if (look) attentionRef.current.until = Math.max(attentionRef.current.until, now + ms);
    activityRef.current = Math.max(activityRef.current, now + ms);
    setMood((prev) => (prev && !prev.leaving && prev.name === name && prev.line === line ? prev : { name, line }));
    moodTimers.current.forEach(clearTimeout);
    moodTimers.current = [
      setTimeout(() => setMood((prev) => prev && { ...prev, leaving: true }), ms - 450),
      setTimeout(() => setMood(null), ms),
    ];
  }, []);
  useEffect(() => () => moodTimers.current.forEach(clearTimeout), []);

  // Browsing the work: every project he gets to show off makes him a little excited
  useEffect(() => {
    if (active === WORK) feel("excited", 2600, { line: excitedLine(featured[selected], selected) });
  }, [active, selected]);

  // The contact section: he turns around in his chair and stays with you while it's on screen
  useEffect(() => {
    if (active !== CONTACT) {
      attentionRef.current.hold = false;
      return;
    }
    const id = setTimeout(() => {
      attentionRef.current.hold = true;
      activityRef.current = performance.now() + 4000;
      // say hello as he turns round (a typing visitor gets his reading face instead), once the
      // mug is down if he was mid-sip
      const hello = () => {
        const m = moodRef.current;
        if (performance.now() > m.until || m.name === "annoyed" || m.name === "excited") {
          feel("greeting", 3000, { look: true, line: t(GREETINGS[Math.min(pokes.current.hello, GREETINGS.length - 1)]) });
          pokes.current.hello++;
        }
      };
      if (coffeeRef.current.active) coffeeRef.current.onDone = hello;
      else hello();
    }, 600);
    return () => clearTimeout(id);
  }, [active]);
  useEffect(() => {
    nightRef.current = evening ? 1 : 0;
  }, [evening]);

  // The monitor shows the selected project in the work section, and the visitor's message as they
  // write it in the contact section
  useEffect(() => {
    const p = featured[selected];
    screenRef.current = {
      project: active === WORK ? { slug: p.slug, title: p.title, technologies: p.technologies, light: p.light, thumb: thumbOf(p.folder) } : null,
      mail: active === CONTACT ? mailRef.current : null,
    };
  }, [active, selected]);

  // Arrow keys move from card to card while the projects are on screen; after the last one, and
  // before the first, they scroll the page again
  useEffect(() => {
    if (active !== WORK) return;
    const onKey = (e) => {
      const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      const card = step && cardEls.current[selected + step];
      if (!card) return;
      e.preventDefault();
      card.querySelector("a").focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, selected]);

  // Bothering him while he works. Hovering: a side-eye and "not now". Clicking: he jumps, turns
  // round cross and waves you off, then gets back to it. The warmer moments (your message, the
  // hello in contact) aren't interrupted by a passing pointer.
  const onAvatarHover = () => {
    const m = moodRef.current;
    const busy = performance.now() < m.until;
    if (coffeeRef.current.active) return; // mid-sip: leave him be
    // On the way down to contact, and in it, he's turning to welcome you, not to be bothered
    if (progressRef.current > CONTACT - 0.5) return;
    // In contact he's yours (or reading your message): no "busy" faces there
    if (attentionRef.current.hold || (busy && m.name === "reading")) return;
    if (busy && m.name !== "annoyed" && m.name !== "excited") return;
    if (!busy || m.name !== "annoyed") pokes.current.hover++;
    feel("annoyed", 2400, { line: t(ANNOYED_LINES[pokes.current.hover % ANNOYED_LINES.length]) });
  };
  const poke = () => {
    // mid-sip: the mug goes down first, then he answers
    if (coffeeRef.current.active) {
      coffeeRef.current.abort = true;
      coffeeRef.current.onDone = poke;
      return;
    }
    const m = moodRef.current;
    // Facing you already (contact, or turned to you as you write): a friendly hello, not "wait"
    const facing = attentionRef.current.hold || (performance.now() < m.until && ["interested", "greeting", "love", "reading"].includes(m.name));
    if (facing) {
      feel("greeting", 2600, { look: true, line: t(FRIENDLY[pokes.current.click++ % FRIENDLY.length]) });
      return;
    }
    if (performance.now() < m.until && m.name === "startled") return;
    pokes.current.click++;
    // Out of the way of his face while he answers (it comes back when the pointer does)
    const tip = document.getElementById("room-tip");
    if (tip) tip.dataset.show = "false";
    feel("startled", 3600, { look: true, line: t(STARTLED_LINES[(pokes.current.click - 1) % STARTLED_LINES.length]) });
  };

  // Clicking things in the room
  const onRoomAction = (action) => {
    if (action === "lights") toggleEvening();
    else if (action === "poke") poke();
    else if (action === "coffee") coffeeRef.current.request = true;
    else jump(action);
  };

  return (
    <div className="home on-page" data-at={SECTIONS[active].id}>
      <a href="#work" className="button skip-link">{t("Go to the projects")}</a>
      <SiteNav tone="room" active={SECTIONS[active].id} onJump={jump} />
      {/* The room: behind everything on a wide screen; on a phone, its own panel under the header,
          above the text, so it's always in view and can be tapped (and dragged to look around) */}
      <div ref={panelEl} className="room" onPointerDown={() => setTouched(true)}>
        {still && <div className="room-still" />}
        <div className="room-canvas" data-ready={sceneReady}>
          <RoomBoundary onFail={() => setSceneFailed(true)}>
            {roomComes && (
              <Suspense fallback={null}>
                <HomeRoom
                  phone={phone}
                  panelRef={panelRef}
                  progressRef={progressRef}
                  nightRef={nightRef}
                  screenRef={screenRef}
                  pointerRef={pointerRef}
                  activityRef={activityRef}
                  attentionRef={attentionRef}
                  moodRef={moodRef}
                  coffeeRef={coffeeRef}
                  onAction={onRoomAction}
                  onAvatarHover={onAvatarHover}
                  onDrawn={() => setSceneReady(true)}
                />
              </Suspense>
            )}
          </RoomBoundary>
        </div>
        {phone && sceneReady && (
          <p className="room-hint" data-gone={touched || active > 0}>{t("Tap things in the room, drag to look around")}</p>
        )}
        <RoomLoader barRef={loaderBar} done={sceneReady || sceneFailed} />
        {sceneFailed && <p className="room-missing">{t("This is a picture of my room. The room itself is in 3D, and this browser could not show it.")}</p>}
      </div>

      {/* The text column stays on plain ground: the room fades out behind it (wide screens) */}
      <div className="home-ground" />

      {/* The note that follows the avatar in the intro */}
      <div
        id="avatar-note"
        className="pointer-events-none fixed left-0 top-0 z-10 hidden xl:block opacity-0 transition-opacity duration-500"
        style={{ willChange: "transform" }}
      >
        <span className="avatar-note-text">{t("that's me, writing Java")}</span>
        <svg viewBox="0 0 200 170" className="avatar-note-arrow" aria-hidden="true">
          <path d="M84 22 C 130 30, 170 80, 186 150" />
          <path d="M174 140 L186 152 L192 136" />
        </svg>
      </div>

      <MoodMarks mood={mood} />
      <RoomFx />

      {/* Label for clickable things in the room */}
      <div
        id="room-tip"
        data-show="false"
        className="room-tip"
      />

      <main className="pointer-events-none relative z-20">
        <Section id="intro" refs={sectionEls}>
          <Intro onJump={jump} />
        </Section>
        <Section id="work" refs={sectionEls} light={featured[selected].light}>
          <Work cards={cardEls} selected={selected} setSelected={setSelected} />
        </Section>
        <Section id="experience" refs={sectionEls}>
          <Experience />
        </Section>
        <Section id="skills" refs={sectionEls}>
          <Skills />
        </Section>
        <Section id="contact" refs={sectionEls}>
          <Contact mailRef={mailRef} feel={feel} />
        </Section>
      </main>
    </div>
  );
};
