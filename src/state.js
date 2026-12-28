import { atom } from "jotai";

// The section of the home page asked for from another page ("About me", "Contact").
// `at` makes every request distinct, so asking for the current section still scrolls to it.
export const homeSectionAtom = atom({ index: 0, at: 0 });

