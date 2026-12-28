import { profile } from "../data/profile";

/** Where the CV is, or null while there is no PDF in public/cv. The build looks (vite.config.js), so
 *  that no visitor has to ask for a file that is not there. */
export const cvUrl = __CV_IS_THERE__ ? `${import.meta.env.BASE_URL}${profile.cv}` : null;
