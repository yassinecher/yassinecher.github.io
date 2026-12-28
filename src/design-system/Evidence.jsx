import { msg, t } from "../i18n/language.js";

// How sure a statement is. Said in words, with a square that is full, half full or empty, so it
// never depends on colour. Red pencil is for what does not exist.

export const EVIDENCE = {
  verified: { label: msg("Verified"), mark: "full", says: msg("Read in the source code or in a written report.") },
  inferred: { label: msg("Inferred"), mark: "half", says: msg("The code strongly suggests it, but nothing states it.") },
  stated: { label: msg("Stated, not checked"), mark: "empty", says: msg("It comes from my CV. The code is not available to read.") },
  planned: { label: msg("Not used"), mark: "none", says: msg("It was installed or planned, and nothing uses it.") },
  unknown: { label: msg("Not known"), mark: "none", says: msg("The code does not settle it.") },
};

export const EvidenceMark = ({ status }) => <span className="evidence-mark" data-mark={EVIDENCE[status].mark} aria-hidden="true" />;

export const Evidence = ({ status, children }) => (
  <span className="evidence" data-status={status} title={t(EVIDENCE[status].says)}>
    <EvidenceMark status={status} />
    {children ?? t(EVIDENCE[status].label)}
  </span>
);
