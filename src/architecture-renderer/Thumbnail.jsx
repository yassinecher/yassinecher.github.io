import { memo } from "react";
import { t } from "../i18n/language.js";
import { LINES, lineColor } from "./lines.js";
import { curve } from "./shapes.js";

// A project's drawing without words: each part is a card with the colour of its object. The parts
// made with the chosen technology are lit.

const HOLLOW = [undefined, "outside", "doubt", "stated"];

export const Thumbnail = memo(({ thumb, title, technology, className = "" }) => (
  <svg
    className={`thumb ${className}`}
    viewBox={`0 0 ${thumb.width} ${thumb.height}`}
    role={title ? "img" : undefined}
    aria-label={title ? t("Drawing of {title}: {n} parts", { title, n: thumb.parts.length }) : undefined}
    aria-hidden={title ? undefined : true}
  >
    {thumb.zones.map(([x, y, w, h], i) => (
      <rect key={i} className="zone-area" x={x} y={y} width={w} height={h} rx="10" />
    ))}
    {thumb.lines.map(([type, main, pieces, dots], i) => (
      <g key={i} style={{ "--c": lineColor(type) }}>
        {pieces.map((points, j) => (
          <path key={j} className="stroke" d={curve(points, 10)} strokeWidth={main ? 4.5 : 2.6} strokeDasharray={LINES[type].dash?.map((v) => v * 1.6).join(" ")} />
        ))}
        {dots.map(([x, y]) => (
          <circle key={`${x},${y}`} cx={x} cy={y} r="6" />
        ))}
      </g>
    ))}
    {thumb.parts.map(([x, y, w, h, tile, hollow, , techs], i) => {
      const on = technology && techs.includes(technology);
      return (
        <g key={i} className="block" transform={`translate(${x} ${y})`} data-hollow={HOLLOW[hollow]} data-on={on || undefined}>
          <rect width={w} height={h} rx="8" />
          {!hollow && !on && <path className="tile" fill={tile} d={`M${w - 70} 0H${w - 8}a8 8 0 0 1 8 8V${h - 8}a8 8 0 0 1-8 8H${w - 70}Z`} />}
        </g>
      );
    })}
  </svg>
));
