// How sure a statement is. Said in words, with a square that is full, half full or empty, so it
// never depends on colour. Red pencil is for what does not exist.

export const EVIDENCE = {
  verified: { label: "Verified", mark: "full", says: "Read in the source code or in a written report." },
  inferred: { label: "Inferred", mark: "half", says: "The code strongly suggests it, but nothing states it." },
  stated: { label: "Stated, not checked", mark: "empty", says: "It comes from my CV. The code is not available to read." },
  planned: { label: "Not used", mark: "none", says: "It was installed or planned, and nothing uses it." },
  unknown: { label: "Not known", mark: "none", says: "The code does not settle it." },
};

export const EvidenceMark = ({ status }) => <span className="evidence-mark" data-mark={EVIDENCE[status].mark} aria-hidden="true" />;

export const Evidence = ({ status, children }) => (
  <span className="evidence" data-status={status} title={EVIDENCE[status].says}>
    <EvidenceMark status={status} />
    {children ?? EVIDENCE[status].label}
  </span>
);
