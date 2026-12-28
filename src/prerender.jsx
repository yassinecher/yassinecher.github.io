import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App, { prepare } from "./App";
import { LANGUAGES, languageAt, notTranslated } from "./i18n/language";

// Runs in the build (vite-plugins/pages.js), not in the browser: the text of a page, as HTML. It goes
// into the file of that address, so that it is on the screen before any code has arrived.
export const render = async (address) => {
  await prepare(address);
  const text = renderToString(
    <StaticRouter location={address} basename={LANGUAGES[languageAt(address)].root}>
      <App />
    </StaticRouter>
  );
  if (notTranslated().length) throw new Error(`${address} has words without French (src/i18n/interface.fr.json):\n  ${notTranslated().join("\n  ")}`);
  return text;
};
