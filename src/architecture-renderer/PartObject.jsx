import { isHollow } from "./graph.js";

/** The object of a part on its tile, as on its card in the plan; the words beside it say the same thing. */
export const PartObject = ({ part }) => {
  const { box, markup, tile } = part.object;
  const hollow = isHollow(part);
  return (
    <span className="part-object" style={hollow ? undefined : { background: tile }} data-hollow={hollow || undefined} aria-hidden="true">
      <svg viewBox={box.join(" ")} className={hollow ? "object hollow" : "object"} dangerouslySetInnerHTML={{ __html: markup }} />
    </span>
  );
};
