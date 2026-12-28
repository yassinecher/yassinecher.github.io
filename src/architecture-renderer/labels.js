// Fitting words into boxes. Archivo gets narrower instead of being cut, so the drawing has to know
// how wide a text is before the browser draws it. Letter widths, in hundredths of the font size,
// were measured at the two ends of the range the drawing uses.

const LETTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,-_/()+*&'";
const measured = (list) => Object.fromEntries(list.split(" ").map((v, i) => [LETTERS[i], +v]));
const NARROWEST = 62; // (the font file goes down to it: design-system/fonts.css)
const WIDTHS = {
  bold: [
    measured("41 40 38 40 40 23 38 40 20 19 39 19 60 40 40 40 40 25 35 23 40 34 55 38 34 35 47 47 50 50 44 39 52 50 22 40 49 39 65 50 53 46 53 49 44 44 49 45 67 47 48 45 41 35 41 41 39 42 41 35 40 41 12 20 20 24 34 26 34 34 49 37 50 18"),
    measured("56 60 55 60 57 30 59 59 26 25 55 26 87 59 60 60 60 37 54 32 59 53 77 55 53 51 71 71 72 73 67 61 80 74 29 59 70 57 85 74 78 67 78 72 67 62 73 68 96 69 68 64 58 58 58 58 58 58 58 57 58 58 20 30 30 33 51 30 36 36 64 41 74 25"),
  ],
  regular: [
    measured("39 39 37 39 39 21 36 38 18 17 35 18 58 38 39 39 39 23 33 20 38 31 50 34 31 34 43 45 49 49 43 38 51 49 20 37 47 37 61 49 52 44 52 48 42 42 48 44 65 46 48 44 39 34 40 39 37 40 39 33 38 39 13 19 19 24 32 26 31 31 47 37 46 17"),
    measured("55 57 52 57 55 27 56 56 23 22 51 23 86 56 57 57 57 33 51 30 56 50 72 51 50 50 68 70 73 73 68 61 80 74 27 56 66 54 85 74 79 67 79 73 67 61 73 65 92 68 66 64 57 52 57 57 56 57 57 54 57 57 21 28 28 33 49 29 36 36 63 41 69 21"),
  ],
};

/** How wide `text` is, in drawing units, when the typeface is `stretch` % wide. */
export const textWidth = (text, size, stretch, weight = "bold") => {
  const [narrow, normal] = WIDTHS[weight];
  const share = (stretch - NARROWEST) / (100 - NARROWEST);
  let sum = 0;
  for (const letter of text) {
    const [a, b] = [narrow[letter] ?? 45, normal[letter] ?? 62];
    sum += a + (b - a) * share;
  }
  return (sum * size) / 100;
};

/** The width (in %) that lets `text` fit in `room`, never wider than the drawing's usual 92 %. */
export const stretchFor = (text, room, size, weight = "bold") => {
  const [a, b] = [textWidth(text, size, NARROWEST, weight), textWidth(text, size, 100, weight)];
  const share = b > a ? (room - a) / (b - a) : 1;
  return Math.floor(Math.max(NARROWEST, Math.min(92, NARROWEST + share * (100 - NARROWEST))));
};

export const fits = (text, room, size, weight = "bold") => textWidth(text, size, NARROWEST, weight) <= room;

/** A name on one line if it stays comfortable to read, else on two. */
export const inLines = (name, room, size) => {
  if (textWidth(name, size, 74) <= room) return [name];
  const cut = (words) => {
    const lines = [""];
    for (const word of words) {
      if (lines.length < 2 && lines[0] && textWidth((lines[0] + word).trimEnd(), size, 82) > room) lines.push(word);
      else lines[lines.length - 1] += word;
    }
    return lines.map((line) => line.trim());
  };
  // Between words first. A name in one long piece is cut inside: stress_predictor, NotificationEventListener
  const ways = [/(?<=[\s,])/, /(?<=[\s,/_-])/, /(?<=[\s,/_-])|(?<=[a-z])(?=[A-Z])/].map((at) => cut(name.split(at)));
  return ways.find((lines) => lines.every((line) => fits(line, room, size))) ?? ways[2];
};
