import { Evidence } from "../design-system/Evidence.jsx";
import { Numeral } from "../design-system/Numeral.jsx";
import { t } from "../i18n/language.js";
import { KINDS, madeBy } from "./graph.js";
import { LINES } from "./lines.js";
import { PartObject } from "./PartObject.jsx";
import { inside, withVersion } from "../lib/words.js";

// The drawing in words: every part, what it does and who it talks to. Nothing is only in the
// picture.
export const PartsList = ({ viewer, title }) => {
  const { index, pickPart, lit } = viewer;
  const talk = (part) =>
    index.outOf(part.id).map((line) => {
      const to = index.part(line.to);
      return (
        <li key={line.id}>
          <Numeral n={to.n} tone="chalk" />
          <span>
            {to.called}
            <span className="strip-quiet">, {t("{what}: {says}", { what: inside(t(LINES[line.type].name)), says: inside(line.label) })}</span>
          </span>
        </li>
      );
    });
  return (
    <div className="parts-list">
      <table>
        <caption className="sr-only">{t("Parts of {title}", { title })}</caption>
        <thead>
          <tr>
            <th scope="col">{t("Part")}</th>
            <th scope="col">{t("What it does")}</th>
            <th scope="col">{t("Sends to")}</th>
            <th scope="col">{t("Proof")}</th>
          </tr>
        </thead>
        {index.zones.map((z) => {
          const parts = index.parts.filter((p) => p.zone === z.id);
          if (!parts.length) return null;
          return (
            <tbody key={z.id}>
              <tr className="zone-row">
                <th scope="colgroup" colSpan={4}>{z.label}</th>
              </tr>
              {parts.map((part) => (
                <tr key={part.id} data-state={lit?.parts.get(part.id)}>
                  <th scope="row">
                    <PartObject part={part} />
                    <div>
                      <button type="button" className="part-button" onClick={() => pickPart(part.id)}>
                        <Numeral n={part.n} tone={lit?.parts.get(part.id) === "on" ? "mark" : "chalk"} />
                        {part.name}
                      </button>
                      <span className="strip-quiet">{[t(KINDS[part.kind]), ...part.technologies.map(withVersion)].join(", ")}</span>
                      {index.team && part.by && <span className="strip-quiet">{madeBy(part)}</span>}
                    </div>
                  </th>
                  <td>{part.does}</td>
                  <td>{index.outOf(part.id).length ? <ul>{talk(part)}</ul> : <span className="strip-quiet">{t("Nothing. It answers whoever asks.")}</span>}</td>
                  <td><Evidence status={part.status} /></td>
                </tr>
              ))}
            </tbody>
          );
        })}
      </table>
    </div>
  );
};
