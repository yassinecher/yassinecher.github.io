import { createContext, useContext } from "react";

// The project being read: { project, architecture, challenges, decisions, viewer }. The documentation
// (MDX) and its components take everything from here, so no fact is typed twice.
const CaseContext = createContext(null);
export const CaseProvider = CaseContext.Provider;
export const useCase = () => useContext(CaseContext);
