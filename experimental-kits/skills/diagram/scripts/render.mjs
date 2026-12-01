import fs from "node:fs";
import { createRequire } from "node:module";
import opentype from "opentype.js";
import { render } from "pele";

const [input, cssFile, defsFile, output, fontSpec, fontFamily = "Shantell Sans", fontSize = "17"] = process.argv.slice(2);
if (!output) {
  console.error("usage: node render.mjs CHART.mmd STYLE.css STYLE-defs.svg CHART.svg [FONT.woff FAMILY SIZE]");
  process.exit(1);
}

const fontFile = fontSpec
  ? createRequire(import.meta.url).resolve(fontSpec, { paths: [process.cwd(), import.meta.dirname] })
  : createRequire(import.meta.url).resolve("@fontsource/shantell-sans/files/shantell-sans-latin-400-normal.woff");
const bytes = fs.readFileSync(fontFile);
const font = opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length));

const { svg } = render(fs.readFileSync(input, "utf8"), {
  limit: 1_000_000,
  outputLimit: 8_000_000,
  maxEdges: 10_000,
  measurer: { width: (text, size) => font.getAdvanceWidth(text, size) },
  fontFamily,
  fontSize: Number(fontSize),
});

const fontFace = `@font-face { font-family: "${fontFamily}"; src: url(data:font/woff;base64,${bytes.toString("base64")}) format("woff"); }`;
const style = `<style>${fontFace}\n${fs.readFileSync(cssFile, "utf8")}</style>`;
const defs = fs.readFileSync(defsFile, "utf8");
const rootEnd = svg.indexOf(">") + 1;
fs.writeFileSync(output, svg.slice(0, rootEnd) + style + defs + svg.slice(rootEnd));
