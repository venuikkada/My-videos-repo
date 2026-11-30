// Converts text strings into vector outline commands (y-up) for 3D extrusion.
import fs from "node:fs";
import path from "node:path";
import opentype from "opentype.js";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const fontFile = (w) => path.join(root, `node_modules/@fontsource/montserrat/files/montserrat-latin-${w}-normal.woff`);

const jobs = [
  { key: "hash", weight: 900, text: "#" },
  { key: "wood", weight: 900, text: "wood" },
  { key: "more", weight: 900, text: "MORE" },
  { key: "ai", weight: 900, text: "AI" },
  { key: "code", weight: 900, text: "</>" },
  { key: "rupee", weight: 800, text: "₹" },
];

const out = {};
for (const j of jobs) {
  const buf = fs.readFileSync(fontFile(j.weight));
  const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  const size = 1; // 1 unit = 1 em
  const p = font.getPath(j.text, 0, 0, size, { kerning: true });
  const bb = p.getBoundingBox();
  const r = (n) => Math.round(n * 10000) / 10000;
  // flip y (SVG y-down -> three y-up)
  const cmds = p.commands.map((c) => {
    const o = { t: c.type };
    if ("x" in c) { o.x = r(c.x); o.y = r(-c.y); }
    if ("x1" in c) { o.x1 = r(c.x1); o.y1 = r(-c.y1); }
    if ("x2" in c) { o.x2 = r(c.x2); o.y2 = r(-c.y2); }
    return o;
  });
  out[j.key] = { cmds, bbox: { x1: r(bb.x1), x2: r(bb.x2), y1: r(-bb.y2), y2: r(-bb.y1) }, advance: r(font.getAdvanceWidth(j.text, size)) };
  console.log(j.key, cmds.length, "cmds", out[j.key].bbox);
}
fs.writeFileSync(path.join(root, "src/data/glyphs.json"), JSON.stringify(out));
