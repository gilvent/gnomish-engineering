---
name: diagram
description: "Render any Mermaid diagram (architecture, pipeline, flowchart, sequence, state, ER, class, C4, mindmap, timeline, and more) to a standalone, themeable SVG image with a customizable design style, using the same Pele pipeline as /bpstack:statechart. Use whenever the user wants a diagram, chart image, architecture picture, pipeline or data-flow drawing, or wants Mermaid text turned into an image, or wants a diagram in a particular look (hand-drawn, clean, blueprint, or their own brand style), even if they don't say 'Mermaid' or 'SVG'."
---

# Diagram

Write the diagram as Mermaid text, then render it to SVG with Pele. This is the render method of `/bpstack:statechart` (its `references/render.md`), lifted out so it works for any diagram and any style.

## 1. Write the Mermaid

Save the diagram as `NAME.mmd`. Pick the Mermaid type that matches the reader's question:

| The reader wants to see | Mermaid type |
| --- | --- |
| A pipeline, data flow, or process with steps and branches | `flowchart LR` |
| Architecture: services, stores, and the tiers that hold them | `flowchart TB` with `subgraph` per tier, or `architecture-beta` for icon-style service maps |
| Who calls whom, in time order | `sequenceDiagram` |
| States and transitions | `stateDiagram-v2` (or `/bpstack:statechart` when there is a TLA+ model) |
| Tables and relations | `erDiagram` |
| A system context or container view | `C4Context` / `C4Container` |

Pele supports every diagram type built into Mermaid 12.1.0. Label nodes and edges in the reader's words. Mark the nodes a style colors with `class ID1,ID2 colorname`. Each style lists its color classes in `references/styles.md`.

Pele ignores Mermaid `theme` and `themeVariables`. The look comes from the style alone, so put no theme config in the `.mmd`.

## 2. Render

Install the packages once:

```sh
npm install --prefix <skill dir>/scripts
```

Then render:

```sh
node <skill dir>/scripts/render.mjs NAME.mmd STYLE.css STYLE-defs.svg NAME.svg [FONT.woff FAMILY SIZE]
```

Write each SVG next to its `.mmd` file, with the same name. The last three arguments name the font. Without them the script uses Shantell Sans at 17, the font of the `highlighter` style. A font is an npm path, such as `@fontsource/inter/files/inter-latin-400-normal.woff`, or a path to a `.woff` file. FAMILY must match the `font-family` that the style's CSS asks for.

The script does these things:

- It passes the render limits, because Pele's defaults are smaller than a large diagram can be.
- It measures text with the real font, because Pele cannot measure a font in Node. Without the measurer, labels do not fit their boxes.
- It puts the font in the SVG, so the diagram looks the same on a computer that does not have the font. The file is about 50 to 100 KB larger.
- It puts the style's `<style>` and the defs first in the SVG. The SVG needs no other file, and it follows the light or dark setting of the viewer when the style has a dark block.

When Pele throws a `PeleError`, show the user the Mermaid text and the error.

## 3. Pick or make a style

The styles are in `<skill dir>/styles/`. Each style is a CSS file and a defs file:

| Style | Look | Font arguments |
| --- | --- | --- |
| `highlighter` | Marker swipes behind handwriting, hand-drawn arrows. The statechart style, unchanged. | none (default) |
| `clean` | Neutral docs look, thin borders, dashed tier boxes | `@fontsource/inter/files/inter-latin-400-normal.woff Inter 15` |
| `blueprint` | White lines and mono type on a blue grid | `@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff "JetBrains Mono" 14` |

To make a new style or change one, read `references/styles.md`. It gives the variables, the class names, and the rules that keep a style correct in both themes.

## 4. Check the render

Look at each diagram before you hand it off, in light and dark, because a label can overflow, an arrow can cross a box, or a color class can miss a shape. You cannot read an SVG as an image, so take a PNG of it with headless Chrome:

```sh
node <skill dir>/scripts/preview.mjs NAME.svg /tmp/NAME-light.png
node <skill dir>/scripts/preview.mjs NAME.svg /tmp/NAME-dark.png --dark
```

Then read the PNGs. `--scale N` sets the pixel ratio (default 2). The script finds Chrome, Chromium or Edge on the PATH, on macOS, or on the Windows side of WSL. Set `CHROME` to use another one. Do not use resvg, rsvg-convert, or ImageMagick to check, because they drop the CSS variables and filters that the styles use, so their picture differs from what the user sees.

The PNG is for checking. The deliverable is the SVG, unless the user asks for a PNG.

## 5. Hand off

Give the user the SVG path and the Mermaid text. Name the style and how to render it again.
