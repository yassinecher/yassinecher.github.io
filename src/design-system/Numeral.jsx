// The number a part carries, on the drawing, in the parts list and in the text. The same number
// always means the same part, so it is the thread between a sentence and the drawing.

export const Numeral = ({ n, tone = "sheet" }) => (
  <span className="numeral" data-tone={tone}>
    {n}
  </span>
);
