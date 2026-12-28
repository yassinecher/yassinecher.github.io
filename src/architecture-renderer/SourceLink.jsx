import { named } from "../i18n/language.js";
import { inside } from "../lib/words.js";

// A piece of evidence: "code:services/ai/…/ChatGateway.java". Public code opens at the exact version
// that was read. Private code is named, not linked: a link that ends on a 404 proves nothing.

const split = (reference) => {
  const at = reference.indexOf(":");
  return at > 0 ? [reference.slice(0, at), reference.slice(at + 1)] : [null, reference];
};

export const sourceUrl = (source, path) =>
  source?.visibility === "public" && source.url && source.commit ? `${source.url}/blob/${source.commit}/${path.split("/").map(encodeURIComponent).join("/")}` : null;

/** What tells apart the files of one list: "api.ts" twice says nothing, "frontoffice/…/api.ts" does. */
const nameIn = (references) => {
  const paths = references.map((r) => split(r)[1].split("/"));
  return (reference) => {
    const mine = split(reference)[1].split("/");
    const file = mine[mine.length - 1];
    const rivals = paths.filter((p) => p[p.length - 1] === file && p.join("/") !== mine.join("/"));
    if (!rivals.length) return file;
    for (let up = 2; up <= mine.length; up++) {
      const folder = mine[mine.length - up];
      if (rivals.every((p) => p[p.length - up] !== folder)) return up === 2 ? `${folder}/${file}` : `${folder}/…/${file}`;
    }
    return mine.join("/");
  };
};

export const SourceList = ({ references, sources }) => {
  const name = nameIn(references);
  return (
    <ul className="proofs">
      {references.map((reference) => (
        <li key={reference}><SourceLink reference={reference} sources={sources} name={name(reference)} /></li>
      ))}
    </ul>
  );
};

/** `long`: with its whole path. `inText`: at the end of a sentence, so without a capital. */
export const SourceLink = ({ reference, sources, name, long = false, inText = false }) => {
  const [key, path] = split(reference);
  const source = sources[key];
  if (!source) return <span>{inText ? inside(reference) : reference.charAt(0).toUpperCase() + reference.slice(1)}</span>;
  const isFile = /[./]/.test(path) && source.commit;
  const label = isFile && !long ? name ?? path.split("/").pop() : named(path); // (the chapters of a report have a French name)
  const url = isFile ? sourceUrl(source, path) : null;
  if (url)
    return (
      <a className="link file" href={url} target="_blank" rel="noreferrer" title={`${source.label}, ${path}`}>
        {label}
      </a>
    );
  return (
    <span title={isFile ? `${source.label}, ${path}` : undefined}>
      {isFile ? <span className="file">{label}</span> : label}
      <span className="strip-quiet">{isFile ? "" : `, ${inside(source.label)}`}</span>
    </span>
  );
};
