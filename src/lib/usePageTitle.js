import { useEffect } from "react";

/** The title of the tab and the description of the page (lib/titles.js). */
export const usePageTitle = ({ title, description }) => {
  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);
};
