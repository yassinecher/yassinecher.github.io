import { useCallback, useSyncExternalStore } from "react";

// The text of each page is written by the build, where there is no window, and the application
// begins with that same text (src/main.jsx). So what depends on the window has an answer for that
// first moment, and gets the real one right after.

/** True while the window matches a media query. `before`: the answer until there is a window. */
export const useMedia = (query, before = false) => {
  const subscribe = useCallback(
    (update) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", update);
      return () => list.removeEventListener("change", update);
    },
    [query]
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => before);
};

const never = () => () => {};
/** False in the text written by the build, true from then on. */
export const useInBrowser = () => useSyncExternalStore(never, () => true, () => false);
