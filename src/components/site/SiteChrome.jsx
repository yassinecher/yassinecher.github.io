import { Link } from "react-router-dom";
import { profile } from "../../data/profile";
import { t } from "../../i18n/language";
import { cvUrl } from "../../lib/cv";
import { useGoHome } from "./Nav";

export const ContactBand = () => {
  const goHome = useGoHome();
  return (
    <section className="contact-band on-page">
      <div className="page-width contact-band-row">
        <div>
          <h2 className="title-2">{t("A question about one of these systems?")}</h2>
          <p className="read">{t("Ask me anything about them, or tell me what you are building. I read every message.")}</p>
        </div>
        <div className="contact-ways">
          <button type="button" className="button" onClick={() => goHome("contact")}>{t("Write to me")}</button>
          <a href={`mailto:${profile.email}`} className="link">{profile.email}</a>
          {cvUrl && <a href={cvUrl} download className="link">{t("Download my CV")}</a>}
        </div>
      </div>
    </section>
  );
};

export const SiteFooter = () => (
  <footer className="site-footer on-page">
    <div className="page-width">
      <p suppressHydrationWarning>{profile.name}, {t(profile.location)}, {new Date().getFullYear()}</p>
      <ul>
        <li><Link to="/projects" className="link">{t("All projects")}</Link></li>
        <li><a href={profile.github} target="_blank" rel="noreferrer" className="link">GitHub</a></li>
        <li><a href={profile.linkedin} target="_blank" rel="noreferrer" className="link">LinkedIn</a></li>
      </ul>
    </div>
  </footer>
);
