import { t } from "../i18n/language.js";
import { LINES } from "./lines.js";
import { LineSample } from "./LineSample.jsx";

// The key, on the drawing itself. Each kind of line can be switched off to read the others, and the
// model says what the height of its blocks counts.
export const Key = ({ viewer, measured = false }) => {
  const { index, architecture, shows, toggleType } = viewer;
  const types = Object.keys(LINES).filter((type) => index.types.includes(type));
  const { label, says = t("The height of a block is its number of {things}, counted in the code.", { things: label }) } = architecture.height ?? {};
  return (
    <div className="key">
      <div className="key-lines" role="group" aria-label={t("Kinds of lines. Press one to hide or show it.")}>
        {types.map((type) => (
          <button key={type} type="button" aria-pressed={shows(type)} onClick={() => toggleType(type)} title={t(LINES[type].says)}>
            <LineSample type={type} />
            {t(LINES[type].name)}
          </button>
        ))}
      </div>
      {measured && label && (
        <p className="key-height">
          <svg viewBox="0 0 14 22" width="14" height="22" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
            <path d="M1 1h12M1 21h12M7 2v18M4 5.5 7 2l3 3.5M4 16.5 7 20l3-3.5" />
          </svg>
          {says}
        </p>
      )}
    </div>
  );
};
