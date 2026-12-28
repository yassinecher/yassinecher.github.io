import { msg } from "../i18n/language.js";

// What travels between two parts. The colour gives the family and the pattern gives the exact
// kind, so a drawing can also be read in black and white. Order is the order of the key.
//
// `color` names a token in design-system/tokens.css (--color-line-…).

export const LINES = {
  http: { name: msg("HTTP request"), says: msg("A question over HTTP, and its answer"), color: "request", dash: null },
  call: { name: msg("Call inside the application"), says: msg("A method call: same program, no network"), color: "request", dash: [11, 4] },
  auth: { name: msg("Sign-in, permission"), says: msg("Who you are and what you may do"), color: "identity", dash: null },
  sql: { name: msg("Database"), says: msg("Queries and rows"), color: "data", dash: null },
  file: { name: msg("File"), says: msg("A file is written or read"), color: "data", dash: [14, 4, 3, 4] },
  event: { name: msg("Event"), says: msg("Said once. Nobody waits for an answer"), color: "event", dash: [9, 5] },
  mail: { name: msg("E-mail"), says: msg("A message sent to a person"), color: "event", dash: [2, 4] },
  stream: { name: msg("Live stream"), says: msg("Stays open, and data keeps coming"), color: "live", dash: null, wide: true },
  discovery: { name: msg("Service discovery"), says: msg("“I am here, at this address”"), color: "quiet", dash: [2, 5], hidden: true },
  unknown: { name: msg("Not known"), says: msg("They are linked. I cannot say how"), color: "request", dash: [4, 6] },
};

export const lineColor = (type) => `var(--color-line-${LINES[type].color})`;
