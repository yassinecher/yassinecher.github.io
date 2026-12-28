// French has spaces that must not break: before : ; ? !, inside « » and in 5 000. In the files they
// are typed as normal spaces, which nobody has to see or remember; here they become the right ones.

const NARROW = "\u202f";
const WIDE = "\u00a0";
// Code, tags, addresses and the target of a link stay as they are
const KEEP = /(`[^`]*`|<[^>]*>|\]\([^)]*\)|https?:\S+|\{[^}]*\})/;

export const typeset = (text) =>
  text
    .split(KEEP)
    .map((piece, i) =>
      i % 2
        ? piece
        : piece
            .replace(/'/g, "’")
            .replace(/ ([;?!])/g, `${NARROW}$1`)
            .replace(/ :/g, `${WIDE}:`)
            .replace(/« /g, `«${WIDE}`)
            .replace(/ »/g, `${WIDE}»`)
            .replace(/(\d) (?=\d{3}(?!\d))/g, `$1${NARROW}`)
            .replace(/(\d) (?=%|€)/g, `$1${NARROW}`)
    )
    .join("");
