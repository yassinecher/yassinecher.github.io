// Where something is in the code: "code:services/ai/…/ChatGateway.java". Public code opens at the
// exact version that is described. What a visitor cannot open is not shown.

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

/** The references that a visitor can open. */
export const openable = (references = [], sources) =>
  references.filter((reference) => {
    const [key, path] = split(reference);
    return /[./]/.test(path) && sourceUrl(sources[key], path);
  });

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

export const SourceLink = ({ reference, sources, name }) => {
  const [key, path] = split(reference);
  return (
    <a className="link file" href={sourceUrl(sources[key], path)} target="_blank" rel="noreferrer" title={`${sources[key].label}, ${path}`}>
      {name ?? path.split("/").pop()}
    </a>
  );
};
