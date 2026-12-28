import { useLayoutEffect } from "react";

/** The whole page takes this light: every colour follows from it (design-system/tokens.css). */
export const useLight = (light) => {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--light", light);
    return () => root.style.removeProperty("--light");
  }, [light]);
};
