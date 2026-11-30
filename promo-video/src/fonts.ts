import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const list: [string, string, string][] = [
  ["Montserrat", "montserrat-latin-700-normal.woff2", "700"],
  ["Montserrat", "montserrat-latin-800-normal.woff2", "800"],
  ["Montserrat", "montserrat-latin-900-normal.woff2", "900"],
  ["Poppins", "poppins-latin-500-normal.woff2", "500"],
  ["Poppins", "poppins-latin-600-normal.woff2", "600"],
  ["Poppins", "poppins-latin-700-normal.woff2", "700"],
  ["Poppins", "poppins-latin-800-normal.woff2", "800"],
  ["Kalam", "kalam-latin-700-normal.woff2", "700"],
];

export const fontsLoaded = Promise.all(
  list.map(([family, file, weight]) => loadFont({ family, url: staticFile(`fonts/${file}`), weight })),
);
