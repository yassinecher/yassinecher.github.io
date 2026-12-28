import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App, { prepare } from "./App";

// Runs in the build (vite-plugins/pages.js), not in the browser: the text of a page, as HTML. It goes
// into the file of that address, so that it is on the screen before any code has arrived.
export const render = async (address) => {
  await prepare(address);
  return renderToString(
    <StaticRouter location={address}>
      <App />
    </StaticRouter>
  );
};
