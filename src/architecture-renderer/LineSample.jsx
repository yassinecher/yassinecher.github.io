import { LINES, lineColor } from "./lines.js";

/** A short piece of a kind of line, as it is drawn on the sheet. `back` turns the arrow round. */
export const LineSample = ({ type, width = 46, back = false, doubt = false }) => {
  const { dash, wide } = LINES[type];
  return (
    <svg className="line-sample" width={width} height="12" viewBox={`0 0 ${width} 12`} aria-hidden="true" style={{ "--c": doubt ? "var(--color-pencil-chalk)" : lineColor(type) }}>
      <g transform={back ? `translate(${width} 0) scale(-1 1)` : undefined}>
        <path d={`M0 6H${width - 8}`} strokeWidth={wide ? 2.8 : 2} strokeDasharray={dash?.join(" ")} />
        <path className="head" d={`M${width} 6L${width - 9} 1.8V10.2Z`} />
      </g>
    </svg>
  );
};
