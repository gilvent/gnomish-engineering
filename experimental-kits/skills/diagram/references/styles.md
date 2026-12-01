# Styles

A style is two files in `styles/`: `NAME.css` and `NAME-defs.svg`. The render script puts both at the top of the SVG. A style with no filters still needs a defs file. Use `<defs></defs>`.

## Colors and fonts

Set Pele's `--pele-*` CSS variables on `.pele`:

| Variable | Sets |
| --- | --- |
| `--pele-bg` | background |
| `--pele-fg` | text |
| `--pele-muted` | secondary text, such as edge labels |
| `--pele-line` | edges and arrows |
| `--pele-surface` | node fill |
| `--pele-surface-alt` | group and cluster fill |
| `--pele-border` | node and cluster border |
| `--pele-accent` | accent marks |
| `--pele-critical`, `--pele-error` | critical items and error text |
| `--pele-font`, `--pele-font-mono` | font stacks |
| `--pele-radius` | node corner radius |
| `--pele-series-1` to `--pele-series-8` | chart series (pie, xychart, and similar) |

Set `background: var(--pele-bg);` on `.pele` too, so the SVG is not transparent.

## Classes

Pele puts these classes on the SVG: `.pele` on the root, `.pele-node` on each node (with `.pele-shape-rect`, `-cyl`, `-diam`, `-stadium`, and so on), `.pele-edges` / `.pele-edge` and `.pele-marker` for arrows, `.pele-edge-label`, `.pele-cluster` and `.pele-cluster-label` for groups and subgraphs, `.pele-title`, `.pele-legend`, and `.pele-note`.

A Mermaid `class ID name` line puts `name` on that node. Color the class with CSS. A flowchart node draws as a `rect`, a `path` (a cylinder), a `polygon` (a diamond), or a `circle`, depending on its shape. So a color rule that names only `rect` misses the other shapes. `clean` and `blueprint` use `:is(rect, path, polygon, circle, ellipse)`. `highlighter` keeps the statechart rule, `rect` only.

## Rules

- Pele writes each Mermaid `classDef` color as a `style` attribute on the node, and a `style` attribute wins over a normal CSS rule. A rule that must win over a `classDef` needs `!important`. Without it, a dark theme keeps the light colors.
- Put mark rules (such as `breaks`, `warn`) after the color classes, so that a mark shows over a color.
- Put a dark block under `@media (prefers-color-scheme: dark)` that sets the variables and the class colors again. Then the SVG follows the viewer's theme. A style that is dark in both themes, like `blueprint`, needs no block.
- Refer to a filter in the defs by its id, as `filter: url(#id)`. Give each id a prefix for its style, such as `hl-`, so two diagrams on one page do not collide.
- Give the font with the render command, and name the same family in `--pele-font`. Pele lays out text with the font that the command gives, so a CSS font that differs from it makes labels overflow their boxes.

## Built-in styles

- `highlighter`: the statechart CSS and filters, copied unchanged from `/bpstack:statechart` `references/render.md`. Color classes: `blue`, `orange`, `purple`, `yellow`, `teal`, `tan`, `pink`. Marks: `breaks`, `mayBreak`, `bugPath`, `repeats`. It hides the boxes around clusters and keeps their titles. In an architecture diagram, the tiers then show only as floating titles. Its color classes color only `rect` nodes, so a cylinder or diamond keeps the yellow default.
- `clean`: color classes `blue`, `green`, `orange`, `purple`, `red`, `gray`. Dashed cluster boxes. Light and dark.
- `blueprint`: classes `accent` (yellow border), `warn` (red border), `muted` (dashed, no fill). One theme.
