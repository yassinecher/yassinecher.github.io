import { tokenizeLine } from "../lib/highlight.js";

/** An excerpt: the file it comes from, then the code. `aside` says where, for the proof. */
export const Code = ({ title, aside, lang = "ts", children }) => (
  <figure className="code">
    {title && (
      <figcaption>
        <span>{title}</span>
        {aside && <span>{aside}</span>}
      </figcaption>
    )}
    {/* Focusable, so that a long line can be scrolled with the keyboard */}
    <pre tabIndex={0}>
      <code>
        {children.replace(/\n$/, "").split("\n").map((line, i) => (
          <span key={i}>
            {tokenizeLine(line, lang).map((token, j) => (
              <span key={j} className={token.type === "plain" ? undefined : `tok-${token.type}`}>
                {token.text}
              </span>
            ))}
            {"\n"}
          </span>
        ))}
      </code>
    </pre>
  </figure>
);
