# Component kit: design guide

Every component in `ui/components/` follows this file. It is the approved outcome of genjutsu (paint), design-taste-frontend and Hallmark (app-screen scope), applied to a kit that renders inside BB's chat.

## Thesis (v3: quiet by default, expressive on purpose)

**Visual.** Part of the conversation, but designed: every block has one thing it is about, and that thing is unmistakable. BB's own neutrals and BB's accent lead; distinct categories get distinct hues from the series palette (`--bbui-c1..c8`), ordered data gets the accent ramp, and success, warning and danger stay reserved for real state. BB's Inter at its 13px scale for body text; titles and headline figures in the display face (`--bbui-display`, BB's font unless a look names another) at weight 620 with slightly tight tracking; tabular numerals on every figure; sentence-case labels; mono only for code, paths, hashes and IDs. Dense but breathing on a 4px unit. The block has one level of depth (`--bbui-depth`); inside it, whitespace, then a hairline, then a tinted well. Never a card inside the block's card. One radius per nesting level.

**Interaction.** Controls feel held: they press in under the finger (`scale`, 0.96 for a button, 0.99 for a full-width row) and spring back, an icon answers the pointer (an arrow moves the way it points, the rest lean in), the mark behind a chosen tab slides to its new place, and a popup opens out of the button that called it. 120ms for colour, 220ms for press and menus, 300ms for icons and sliding marks, 420ms for expanding. Hover shows a styled readout (the value under the pointer), never just a native `title`. When a block finishes streaming, its marks may draw in once (bars grow, lines trace, figures count up) in up to 700ms, staggered; after that nothing moves except a running Timer or ticking clock. A small overshoot (`--bbui-spring`, `--bbui-settle`) belongs to what the user just touched and to nothing else: data never bounces, and there is no looping decoration outside the Expressive group. Reduced motion shows the end state at once.

**Allowed patterns:** tabular numerals, mono for code/paths/hashes, hairline rules, the series palette for categories and the accent ramp for levels, gradient fills under area lines and in bars and arcs (from the mark's own colour to transparent or to a lighter step), one level of depth on the block, display figures, a single draw-in after streaming, the skeleton pulse, a live Timer tick.

Dials: variance 5, motion 4, density 7.

## Performance and prompt budget

Every block lives in a thread that can hold dozens of them, and every session pays for the always-on prompt.

- **Prompt changes are measured.** `npx tsx scripts/eval.ts --runs 2` asks a real model 20 made-up questions with the prompt and its tools and scores the cards (each run is 40 paid calls, about a minute). Run it before and after a change to the prompt or the index; a run varies by two or three cases on its own.
- **Prompt.** Never grow the core prompt (`CORE` in `ui/library.ts`, the preamble in `scripts/generate.ts`). New components, looks and topics are described on demand through `openui_components`. Descriptions stay one sentence, under ~200 characters. New components join an existing group (a new group adds a label to the index). `STOCK_EDITS` in `scripts/generate.ts` trims OpenUI's own prompt text; each edit throws if OpenUI's wording changes, so an upgrade can't silently grow it back. OpenUI's own rules about components that are only indexed (Form, Tabs/Accordion/Modal, card blocks, inline Text, EditableTable) move from the prompt to those components' docs. `openui_examples` returns the five designed replies in `scripts/examples.ts`; the generator throws if one stops parsing.
- **Per theme, not per block.** Work that reads the DOM or BB's colours (resolving palettes, measuring fonts) runs once per theme change at module scope and is shared by every block.
- **Motion runs once,** only for a block the user watched stream in, only once it has ended and is on screen (one IntersectionObserver per fence, `ui/motion.ts`). The fence carries `data-bbui-motion` (`stream`, `wait`, `run`, `off`); `app.css` holds entrances while `stream` or `wait` and drops them when `off`, so a block from history, or one bb remounts after it played, shows its final state. While streaming the only motion is a 180ms opacity fade as each top-level part arrives. Anything that keeps ticking pauses when hidden.
- **Caps.** Inputs from the agent are capped (items, points, characters) so a long reply stays fast; say the cap in the component's notes.
- **No new dependencies** for what a few lines of SVG or CSS can do.

## Kit (`kit.tsx`, `../data.tsx`)

- `Skeleton({lines|height})`, `EmptyState({title, hint})`, `ErrorState({title, detail})`.
- `LoadedView({loaded, parse, isEmpty, empty, skeleton, children})`: the four states of a file-backed region.
- `useThreadFile(path, {media})` (`../data.tsx`): reads a file of the reply's thread through the server (workspace-relative, `$BB_THREAD_STORAGE/...` or `/tmp/...`). Returns `{state: "loading" | "error" | "ready"}`; with `media` a data URL. A text file is read again every 3 seconds while its block is on screen (`../live.ts` `useRead`); a failed refresh keeps the last good value with `stale` set, which `LoadedView` says under it. Depend on `FenceContext`'s fields, not the object: it changes with every answer.
- `Button({variant: "primary" | "tool", state})`: the 8-state control. Class `.bbui-btn` if you need the raw element. `tool` is an icon on its own (28px, no box until it is pointed at); tools side by side sit in a `.bbui-tray`. `data-size="small"` for one inside a row.
- `tip("words")` (`../Tips.tsx`): spread on a control that shows only an icon; its name comes up under it after a short rest, and at once from one tool to the next. The control still needs its `aria-label`.
- A field being typed in: border `--bbui-ring` and a 3px outline in `--bbui-glow`. A popup: `--bbui-float`, radius 12px, `bbui-open` with its `transform-origin` at what opened it.
- Native controls take a class, never their own CSS: `.bbui-field` (input, textarea, select), `.bbui-check` (checkbox and radio), `.bbui-range` (a slider; `--at`, 0 to 1, fills its line), `.bbui-stepper` (a count between two `tool` buttons).
- `Segmented({label, value, options, onChange})`: one of a few, with a mark that slides to the one picked (`value: null` picks none). In a narrow box its parent needs `min-width: 0` or a `minmax(0, 1fr)` column, or it pushes the block wider.
- `useGlide(list)`: items with `data-glide` slide to their new place when `list` changes. `useReorder(order, move)`: rows dragged by a `.bbui-grip`; keep the up and down buttons beside it for the keyboard.
- Colour: what a control is set to is `--bbui-action`. Data, and the part of the data that is picked (a pin, a row, a bar), is `--bbui-accent`.
- `useAsk()(text)`: sends `text` as the user's next message. Use for choices, approvals and follow-ups.
- `useStreaming()`: true while the reply streams. Draw charts and enable interactions only when false.
- `useDrawIn()`: `{hold, animate}`. `hold` while a watched block streams (show a `Skeleton` of the final height), `animate` when the block may draw in; CSS entrances need nothing more, the fence holds and releases them.
- `Counting({value, format})`: a figure that counts up once with the block's draw-in; the final text sizes the box.
- `Ring({value, size, stroke, tone, label, children})`: a 0..1 ring that fills once with the draw-in, then eases between values; children sit in the middle. Rings in Tests, Checklist and Timer.
- `cat(i)`: the class for the i-th identity (set, group, lane, series): `bbui-cat1..8` set `--bbui-cat` (and fill/background) to `--bbui-c1..c8` in fixed order; the 9th and up share one grey (`bbui-cat0`), never a cycled hue. Read `--bbui-cat` for strokes and borders. Ordered data (levels, heat) uses the accent ramp instead: `color-mix` of `--bbui-accent` toward the surface, one hue, lightness moving one way; diverging data adds a second hue with grey at zero (numbers.tsx `seqColor`, `divColor`).
- `.bbui-enter`: put it on any element with a one-shot CSS entrance; the fence holds it while the block streams or sits off screen and drops it for blocks from history.
- Hover readout: inside the numbers group's `Chart`, put `data-tip="text"` on a mark and the chart shows it in a styled readout under the pointer. Never a native `<title>`.
- `fmt(n, {decimals, compact, unit})`, `clamp`, `TONES` (`neutral|accent|good|warn|bad|info` to a token), `cx`.
- Base classes: `.bbui` (put on every component root), `.bbui-label`, `.bbui-head`, `.bbui-figure`, `.bbui-mono`, `.bbui-well`, `.bbui-rule`.

## Contract

A group is one file `ui/components/<group>.tsx` exporting one `ExtraGroup` (`types.ts`): `{ name, notes?, components, examples }`, and its stylesheet `ui/components/<group>.css` (class prefix `bbui-<group>-`). Do not import CSS from `.tsx` (Node cannot load it); the stylesheet is registered in `styles.css` by the integrator. Do not edit `kit.*`, `types.ts`, `index.ts`, `styles.css`, `../library.ts`, `../data.tsx`, `../../app.tsx` or `scripts/`; ask for a kit change in your report instead.

- `defineComponent({ name, description, props, component })` from `@openuidev/react-lang`, zod from `zod/v4`.
- **Prompt budget.** The agent reads the signature (name, props in order, description) only when it asks for the component, but keep it tight: description one sentence (under ~200 chars) saying what it is for and anything non-obvious about the arguments; props flat, required first, the most distinctive prop first (key order = positional order); use `z.enum` for fixed choices; no deep nesting (use a child component with `.ref` for repeated items, e.g. `BoardItem`).
- **Names** are unique across the library (OpenUI built-ins are taken: Card, Stack, Table, Tabs, Steps, Button, Image, Tag, Callout, Form, Input, Select, Slider, ... see `generated/openui.ts` PROMPT). Child item components follow `<Parent>Item`.
- **Example:** one complete program per component in `examples`, starting `root = Stack([...])`, using realistic, clearly sample data (dates in sequence, totals that add up, no fake-precise claims). It must parse.
- **Interactive inputs** that the program can read (`$binding`) follow OpenUI's built-in pattern: study `Slider` / `RadioGroup` in `node_modules/@openuidev/react-ui/dist/index.mjs` (`reactive(...)` schema and `useStateField`). Inputs inside a `Form` must also register in form state like the built-ins do (study `useSetFieldValue` / `useFormName` usage there), so the submitted answer reaches the message.
- **Props arrive possibly partial while streaming** (`useStreaming()` true): guard every array and number; never throw from render.

## Rules every component meets

1. `.bbui` on the root. Every colour, font, radius and duration from a token.
2. Controls: eight states (default, hover inside `@media (hover: hover)`, `:focus-visible` ring at once, active presses in with `scale` and springs back, disabled = `opacity: 0.55` + `cursor: not-allowed` + native `disabled`, loading, error, success). 32px tall, 44px hit area. `type="button"` on every button. Labels and `aria-*` on every field.
3. Regions that load data: skeleton, empty (what is empty + how to fill it), error (what broke + what to do), data. Use `LoadedView`.
4. Charts: inline SVG written for the data, no chart library. Bars <= 24px, from zero, rounded 2px at the data end only; lines 2px; 3 to 5 hairline gridlines; one y-axis; no 3D and no drop shadows on marks. Gradients only from a mark's own colour (area fills, bar and arc fills). Mark the one thing the chart is about (the current value, the biggest change, the target) more strongly than the rest. Hover shows a styled readout. Colour SVG through CSS classes or `style={{ fill: "var(--bbui-accent)" }}`, never a `fill="var(...)"` attribute. Axis and value text in `--bbui-muted` / `--bbui-ink`, `--bbui-tiny`. Figures and axis ticks are tabular; names are not (Inter's tabular set widens the hyphen), so a tick that holds a name also takes `bbui-numbers-name`.
5. Motion: `transform` (for controls its single properties `scale`, `rotate` and `translate`, so a press never undoes a transform that places the element), `opacity` and `stroke-dashoffset` only; never `transition: all`, never animate width/height/top/left (animate `transform: scaleX()` with `transform-origin` instead). Draw-in runs once after streaming, up to 700ms, through the fence's motion state (see Performance). A new entrance class joins the list in `app.css`. Every animation has a `prefers-reduced-motion: reduce` override. A chosen or ticked state moves by transition, never by a keyframe animation: that would play again each time bb puts the block back.
6. Copy: no em or en dashes anywhere (use a comma, colon, full stop or hyphen), no tracked capitals, eyebrows or small caps, no middle-dot-joined strings, no decorative status dots (a dot only for real state, with a text label), no emoji as icons, no "Oops", no exclamation marks. Icons: `lucide-react` (already a dependency of OpenUI; one family), 14 to 16px, `strokeWidth` 1.75.
7. Layout: fits the chat measure (about 640 to 760px) and down to 320px; `min-width: 0` on flex/grid children; long text wraps (`overflow-wrap: anywhere` for paths and hashes); tables full width, horizontal rules only, no outer border.
8. Accessibility: semantic elements (`button`, `ol`, `dl`, `table`, `figure` + `figcaption`), charts get `role="img"` and an `aria-label` that states what the chart shows, contrast AA.

## OpenUI's own controls (`controls.css`)

OpenUI's Button, IconButton, Input, TextArea, Select, DatePicker, Slider, RadioGroup, CheckBoxGroup, SwitchGroup, Chips, OptionCards, Tabs, Accordion and Modal keep their markup and behaviour and take the kit's look and press through one stylesheet over their class names (re-check it on every `@openuidev/react-ui` upgrade). What the user picks takes `--bbui-action`; `--bbui-accent` stays for data. What they open is drawn on the page's body, outside the block: `BlockTheme.tsx` gives it the class `bbui-portal`, with the look's own tokens when the block has a look, and every rule for a popup starts from that class, because other plugins on the page use OpenUI too. `html[data-bbui-still]` (set in `app.tsx`) stops the motion of what stands outside a block. A Slider without a label in a FormControl drops the field name OpenUI writes for one (`withFieldNameHidden`).

## OpenUI's own parts (`stock.tsx`, `stock.css`)

TagBlock, TextContent and Callout keep their stock props and descriptions (the prompt doesn't change) and draw through `stock.tsx`: a tag that is a status word ("Passed", "3 failed", "At risk", "In progress") takes its tone, anything else stays neutral; a large-heavy TextContent that is only a figure ("12,480", "$48.2K", "3.9%") is a KPI in `.bbui-figure` and counts up once; Callout "error" draws as an error (stock draws it as a warning). `stock.css` restyles Table (tabular figures, row hover), Callout (a tinted panel with an icon per tone instead of the side stripe), Steps (accent circles joined by a visible line, the title leading) and MetricIndicator (the main figure in the display face) over react-ui's class names, scoped to the fence. A rule under CardHeader was tried and dropped: it split small KPI cards. Re-check those selectors on every `@openuidev/react-ui` upgrade.

## Emphasis on OpenUI's charts

OpenUI's BarChart, LineChart and AreaChart keep their props and descriptions (the prompt is unchanged) but draw through `numbers/charts.tsx`: a skeleton while a watched block streams, then one draw-in; line and area charts turn on OpenUI's hover crosshair. `Focus(chart, emphasis, $selected)` lays the story over one of them: the highlighted category or series stays and the rest fade (CSS on OpenUI's mark groups), a target line (its label moves under the line when a line chart's data runs through it; bars keep it above), notes on points, the first-to-last change coloured by `goodWhen` (arrow and words, never colour alone), and click or arrow keys to pick a point, then an Ask button that sends the filled question with the point as its context. Positions come from what OpenUI drew (`numbers/geometry.ts` reads its tick attributes and bars); if its markup changes the layer hides and notes fall back to a list. The preview harness checks every mark against the measured geometry to 1px. Its fourth prop, `steps`, tells the story in turns: each step's title and text sit above the chart, its highlight, target and notes replace the base emphasis (`storyAt`), and Previous and Next move between them while the chart stays mounted. Over a PieChart or Table, Focus picks a slice or row instead (`PickView`: highlight and ask, found through react-ui's markup in `PICK_ITEM`; re-check on upgrade). NetworkGraph takes the same `ask` for a clicked node.

## Wide view, copying and saving (`ui/LookFence.tsx`, `ui/capture.ts`, `ui/astext.ts`)

Every finished block has a toolbar on its top edge, half in the margin so that it covers nothing, shown on hover or focus. Open wide moves the block's own host element (rendered through a portal) to `<body>` as a fixed overlay at z-index 901 over a scrim; nothing remounts, so inputs keep their values, except an App iframe, which reloads. Escape or the button closes it and focus returns. Copy as image draws the block into an SVG `foreignObject` (resolved custom properties inlined on the clone, the page's authored CSS, used fonts as data URLs), then onto a canvas, and writes a PNG to the clipboard, saving the file when the clipboard refuses. Iframes and pictures from other sites come out as blank boxes. Save as web page puts the same clone and styles in one HTML file whose Content-Security-Policy allows no script and no request; typed passwords are left out. Copy as text walks the drawn block as a screen reader would and writes Markdown; a component whose page holds less than it knows (a chart's numbers, a table's other pages) hands over its own words with the `saysAs` ref. Nothing here costs anything until clicked.

## Expressions and WhatIf

OpenUI Lang recomputes expressions live: `+ - * /` on `$vars` and numbers, `@Round(x, digits)`, and `@Sum`, `@Avg`, `@Min`, `@Max` over a list. That is the whole calculator; no component evaluates formulas. `WhatIf` (inputs group) only lays it out: inputs on one side, outputs built from expressions on the other, each with its change from the values it first settled on (caught two frames after streaming ends, since the first render sees `$vars` unset), toned by `better`.

## Build your own group (agent-built components)

`build.tsx` lets the agent draw what no component does from Box, Span and Shape, styled by its own CSS in a Style. The agent's classes render as `bbu-<name>` and only its Style reaches them; `ui/css.ts` prefixes the classes in its CSS, scopes it to the block (minus nested Use blocks) with `contain: paint`, and refuses anything that loads. The plugin's own defaults around those parts use `bbui-build-*` (focus ring, Shape and Use boxes). The notes point the agent at the kit tokens, so built components follow light, dark and the reply's Look like everything else.

## Expressive group (opt-in motion)

One group, `expressive.tsx`, is allowed to break the motion and decoration rules above, for showcase and celebration moments (a launch summary, a finished checklist), never for ordinary data. Everything else in this file still applies to it: tokens only, copy rules, accessibility, layout, streaming guards. What it may do, and the limits:

- **Allowed:** gradients and glows built from the accent ramp (`color-mix` of `--bbui-accent` with the surface), cursor-following light, tilt up to 6 degrees, motion longer than 420ms, continuous loops, particles on a canvas.
- **Loops pause or stop.** Anything that moves for more than 5 seconds pauses on hover and on focus inside it, has a visible pause/play button, and stops when off screen (IntersectionObserver) or when the page is hidden. Short flourishes (shimmer, beams) run a few cycles and then rest.
- **No flashing** more than three times a second, no sound, no autoplay video.
- **Reduced motion** (`prefers-reduced-motion: reduce`) shows the finished, static state at once: final numbers, full text, a still layout, no particles.
- **Nothing moves while streaming.** Motion starts once the reply has finished (`useStreaming()` false).
- **Still `transform` and `opacity`** (and canvas) for anything that animates; never animate layout properties.
- Group notes tell agents to use at most one expressive component per reply.

## Checks before you report

```bash
npx tsx scripts/check-group.tsx ui/components/<group>.tsx   # examples parse, render (streaming and not), signatures fit
npx tsc --noEmit                                               # must be clean for your files
node ~/.claude/skills/hallmark/scripts/sloplint.mjs ui/components/<group>.tsx ui/components/<group>.css --scope app
```

Fix every failure. For sloplint, fix every FAIL; fix every REFLEX or waive it in a comment at the top of your CSS with a real reason.
