# OpenUI Live Replies

A [bb](https://getbb.app) plugin that lets agents answer with live UI: [OpenUI Lang](https://www.openui.com) blocks drawn inline in chat as cards, charts, tables, forms and more. Buttons and forms write the user's answer into the message box: answer several cards, add a note, undo a wrong click, then send it all as one message.

See [PLUGIN_OVERVIEW.md](PLUGIN_OVERVIEW.md) for what it does, its requirements, and its costs.



https://github.com/user-attachments/assets/7782c2af-29fb-43af-956a-e492a8bacd75



## Screenshots

Everything below is the plugin's own rendering, on bb's dark theme.

<img width="3200" height="2000" alt="Three figures with their trends over a bar chart with Friday highlighted" src="screenshots/hero.png" />

**Dashboards**: gauges and charts from numbers the agent already has.

<img width="3200" height="2000" alt="02-dashboard" src="https://github.com/user-attachments/assets/0d05efc5-5b22-4ae0-a570-d2bb0f7b9aa0" />

**Reports**: test runs with failures first, file and line.

<img width="3200" height="2000" alt="03-reports" src="https://github.com/user-attachments/assets/bfcf14f8-3d74-47b4-9826-2caa9f0bbf2a" />

**Diagrams**: flows drawn from Mermaid.

<img width="3200" height="2000" alt="04-diagram" src="https://github.com/user-attachments/assets/ef8cdc80-4085-4f57-a3bb-023eb78e925e" />

**Decisions you can click**: re-weight criteria live, then put the pick in your message.

<img width="3200" height="2000" alt="05-decision" src="https://github.com/user-attachments/assets/7c08b128-d8b8-4bb5-9185-41f748531a09" />

**Planning**: roadmaps with a today line and kanban boards.

<img width="3200" height="2000" alt="06-planning" src="https://github.com/user-attachments/assets/8f15681c-993a-4611-b2c3-5819f4db4f2b" />

**Learning**: quizzes and flashcards, with the score sent back when you're done.

<img width="3200" height="2000" alt="07-learning" src="https://github.com/user-attachments/assets/130ca042-2b2e-4c30-a4aa-9082a967651e" />

**Code and logs**: diffs and build output with errors counted.

<img width="3200" height="2000" alt="08-code" src="https://github.com/user-attachments/assets/07ea66fb-2550-4de6-b5a6-7d01a954790b" />

### New in 0.4

**Approvals and commands**: what changes, where and how to undo it, before you say yes.

<img width="3200" height="2000" alt="An approval with the values before and after, over a command to type in a terminal" src="screenshots/approvals.png" />

**Cards that stay current**: a job's status lives in a file, and the card follows it.

<img width="3200" height="2000" alt="A status card for a long job with four steps and an alert" src="screenshots/live-cards.png" />

**Numbers from your files**: charts and tables read a CSV or JSON file directly.

<img width="3200" height="2000" alt="A bar chart and a sortable table read from sales.csv" src="screenshots/files.png" />

**Review**: comment on the exact line, then send every comment together.

<img width="3200" height="2000" alt="A migration plan with a comment being written on line 6" src="screenshots/review.png" />

**Simulations and formulas**: press play and see it happen.

<img width="3200" height="2000" alt="Two curves of a spreading rumour, stopped at day 26 of 60" src="docs/screenshots/simulation.png" />

**The Playground**: every card, drawn live, to try and change.

<img width="3200" height="2000" alt="A wall of small live cards with a search box and tabs" src="screenshots/playground.png" />

### New in 0.3

**An answer, not a chart**: the finding first, then one chart with the point marked (Focus).

<img width="760" alt="A headline over a bar chart with Saturday highlighted, a daily goal line and a note" src="docs/screenshots/designed-answer.png" />

**KPI tiles**: SparkCards in a Grid, then the trend against its goal.

<img width="760" alt="Three KPI tiles with change badges and sparks over a revenue line chart with a goal line" src="docs/screenshots/kpi-tiles.png" />

**Head to head**: Versus marks the winner of each row and tallies them.

<img width="760" alt="Postgres and DynamoDB compared with mirrored bars and a recommendation" src="docs/screenshots/versus.png" />

**A calculator with no code**: WhatIf recomputes as you change the inputs.

<img width="760" alt="Seats and price steppers beside monthly and yearly totals" src="docs/screenshots/whatif.png" />

**A look of its own**: Look("aurora") over Milestones.

<img width="760" alt="A violet glowing card with a milestone path, the third stone marked You are here" src="docs/screenshots/look-aurora.png" />

## Components

On top of OpenUI's standard library (cards, tables, charts, forms, tabs and more), this plugin adds the components below. Agents fetch their signatures with the `openui_components` tool when they need them, so the always-on prompt stays small. Plan, Decision, Choice, Quiz, FollowUps, TimeZones, Checklist, TierList, Draft and Redline put the user's answer in the message box, and the block shows what is waiting there and what was sent; Focus, Insight, NetworkGraph and WordCloud ask about what the user clicks.

When an agent can't go on without an answer, its `ask_openui` tool opens a block as a form above the message box, with Send and Skip. The agent waits and gets the answer as soon as the form is sent; the draft in the message box stays as it was.

Answers go to the agent, so don't type a key or password into a block. `ask_openui` refuses a password field, `check_openui` reports it, and a block that still shows one carries a warning. For secrets there is `bb secret request`, bb's own form that writes the value to a file the agent does not read.

**Pinned cards.** The pin button keeps a card in the row above the message box, up to five per thread. It is the same card: answers and what you type show in both places. An agent can pin a card kept in a file with `bb openui pin <file>`, which suits the status of a long job.

**What a button can do.** Ask the agent something, open a link, copy text (`@Copy`), open a file in bb at a line (`@OpenFile`), or open New thread with a prompt that you check and send (`@NewThread`). After a copy you see the start of what was copied.

**From the command line.** `bb openui check <file>` says what is wrong with a card kept in a file: its grammar, empty or uneven charts, and files that aren't there. `bb openui components <name>` prints how a component is written, and takes words such as "word cloud" too.

**What the agent can read.** `bb openui read` tells the agent what you have filled in, picked and answered on the cards on screen, sent or not. It asks the open bb windows when it runs and stores nothing; you see a note each time, and a card with a password field is left out. It can't fill anything in.

**Commenting on a part.** Press the comment button, then click a bar, a table cell, a plan step or any words, and say what should change, or just press Agree, Disagree or Tell me more. The arrow keys step through the parts, Enter picks one and Escape leaves. Each comment goes in your message box with the name of the part, so you can collect several before you send.

**Show as a card.** A longer reply that is plain text has this button, and text you select in a reply has it too. It puts the request in your message box; you send it. The command **Cards: ask for a card** (command palette, and Settings can give it a shortcut) does the same for your next question, or for the last reply when the box is empty.

**The Playground** is a page in the sidebar with a wall of every card, drawn live. It is off at first: turn on **Show the Playground** in the plugin's settings and let bb's window load again. Search it ("map", "approve"), pick a kind, or press **Surprise me**. An opened card works as it does in a reply, and has controls for its settings, its look and its numbers, a phone, reply or wide width, **Watch it arrive** to see it stream in, and its code to edit. Buttons and forms there send nothing and nothing you do is kept. The map and picture examples look themselves up online, as they do in a reply.

**Recipes.** A card you want again next week: **Save as recipe** in its More menu keeps its layout. To have it made again, tell an agent to run `bb openui recipe <name>`. In the Playground it stands under **Saved by you**, where you can start a thread that asks for it with new values, or copy that request for a thread you have open. The command gives the agent the layout, and it is told to replace everything in it. A card kept in a file, or with a drawing saved in its thread, can't be saved this way.

A part of a block that can't be drawn is left out. The block then says so under it, as it does when the reply was cut off, and **Ask to fix** puts a request for the agent in your message, with what went wrong.

Every finished block also has these buttons on hover: **Pin**, **Comment on a part**, **Open wide** shows it over the chat at up to 1400px (Escape closes it, inputs keep their values) and a **More** menu that takes the card elsewhere: **as text** copies Markdown to paste into a pull request or a document (charts become tables of their numbers, a table gives all its rows, a diagram its Mermaid source, and a password is never copied), **as image** puts a PNG on the clipboard, or saves it when the clipboard refuses, and **as web page** saves one HTML file that opens anywhere: what the card shows now, with no script and nothing loaded from the internet (print it from the browser for a PDF). For a card with charts it also has **Show charts as tables**, which puts their numbers in the charts' place. A picture opens in bb's viewer: zoom, drag, and step to the other pictures of the block. Blocks the user watched stream in play a short entrance once (bars grow, lines trace, figures count up); blocks from history and reduced motion show the final state.

### Numbers and charts

| Component | What it does |
| --- | --- |
| Progress | A level toward a goal: slim bar plus the figure. |
| Gauge | A level against a limit as a half-circle meter with the figure, e.g. CPU against 100%. |
| Sparkline | Tiny inline trend of a list of numbers, no axes, last value marked and printed. |
| SegmentedBar | Shares of one whole as one stacked bar with a legend of label, value and share. |
| CalendarHeatmap | Activity per day as weeks of squares, last 53 weeks at most. |
| Treemap | Sizes as nested rectangles, e.g. disk usage by folder. |
| Histogram | Distribution of raw values (latencies, sizes, scores) as counts per bin. |
| BoxPlot | Spread of several samples side by side: median, quartiles, whiskers at 1.5 IQR and outliers. |
| Heatmap | A matrix of numbers as shaded cells, e.g. errors by hour and day. |
| Funnel | Stages of a flow as shrinking bars with the conversion from the step before. |
| KeyValue | Facts as a list of name and value, e.g. branch, author, checks. |
| Diagram | Flowcharts, sequences and state machines from Mermaid source, drawn by bb's renderer. Click a box and only what it connects to stays bright; play a flow, sequence or state machine step by step; save it as an SVG that keeps its colours in other apps. |
| TextContent, MarkDownRenderer | Text in Markdown. A formula between `$$` signs is drawn as math; a single `$` stays money. |
| Grid | Tiles side by side for comparable items; widths [2, 1] makes unequal columns, e.g. a chart beside its notes. |
| Sankey | Flows between stages, e.g. budget to teams to projects, or traffic sources to pages. |
| Quadrant | A 2x2 for prioritising, e.g. impact against effort, with every item listed by quadrant. |
| Bullet | KPIs against targets on qualitative bands, one row each. |
| Venn | Overlaps of 2 or 3 sets with a count in each region. |
| Bridge | A financial waterfall: a start total, signed changes and the end total. |
| Focus | Tells the story of a bar, line or area chart: a highlighted bar or series, a target line, notes on points, the change coloured by whether up is good, steps told in turns; click a point, slice or row to ask about it, or to open the details behind it. |
| SparkCard | KPI tile: label, big figure, change badge and a spark of recent values. |
| Insight | One finding: the sentence, the figure behind it, a mini chart and a button that asks why. |
| Waffle | Shares as a 10 by 10 grid, so "7 in 10" reads at a glance. |
| Rings | Progress toward targets as nested rings, fitness-watch style. |
| LiquidGauge | A level as a round tank filled to it, e.g. storage used. |
| Simulation | Amounts that change step by step (a rumour, a loan, a cooling cup), with Play, Pause, Step and a slider; inputs in the card can change the run. |
| Plot | Curves from formulas such as `sin(x)` or `a x^2 + 1`; Sliders and Steppers can bend them, and the pointer reads values. |
| Candlestick | Open, high, low and close per period, the last close tagged on the axis. |
| Versus | Two things head to head with mirrored bars per attribute, each winner marked. |

### Inputs and learning

| Component | What it does |
| --- | --- |
| Stepper | A count with minus and plus buttons and a typed field (guests, servings, seats). |
| Rating | 1 to max stars (default 5) picked by click or arrow keys. |
| ListEditor | An editable list of short strings: add, edit, reorder and remove (labels, steps, names). |
| Rank | Items the user puts in order, best first; the answer lists them numbered. |
| Swatches | CSS colours, plain or {value, name}, to copy or pick; `custom` adds a picker for any other colour. |
| FollowUps | Suggested next questions as a quiet list; a click puts that prompt in the message box. |
| Timer | A countdown from seconds with start, pause and reset; a stopwatch when seconds is omitted. |
| Quiz | A self-check quiz, one question at a time, with the score at the end and a button to share it. |
| Flashcards | A deck to practise: flip each card, mark it known or again, move back and forth; keeps a tally. |
| Walkthrough | A guide shown one step at a time with progress and previous/next; for procedures the user follows along. |
| WhatIf | A calculator with no code: steppers or sliders bound to variables, outputs computed from them with their change from the start. |

### Time and planning

| Component | What it does |
| --- | --- |
| Timeline | Dated events in order down a rail: incidents, histories, changelogs. |
| Calendar | Month grid of events with previous/next month; an agenda list on narrow widths. |
| Roadmap | Gantt of dated work by lane over a date axis, with a today line. |
| Board | Kanban board: one column per status with counts. |
| Status | Workstream health rows: worded status, progress, owner, due and a note. |
| Plan | A plan the user approves before work starts: numbered steps with files, risk and estimate, then Approve or Change something. |
| Approval | One risky change you say yes or no to: where it happens, each value before and after, the side effects and how to undo it. Your answer repeats all of that, so a yes counts only for what you saw. |
| Decision | Weighted comparison the user tunes: weights (0-5, default 3) per criterion re-rank options live; Go with X puts the pick in the message box. |
| Choice | Options the user picks from, one large slide each in a carousel (arrows, dots, swipe): directions, designs, approaches; `sideBySide` shows them all at once to compare. |
| Estimate | Three-point estimates: a range bar and PERT mean per task, total P50 and P90. |
| Acceptance | Is it really done: criteria with worded status and evidence, summary counts. |
| Milestones | A journey as stepping stones on a curving path: done, You are here, and what's next. |
| People | Initials avatars with role and state (online, away, busy, or short text like "Reviewing"). |

### Structure and media

| Component | What it does |
| --- | --- |
| Tree | File or concept tree: path strings ("src/a.ts"; shared folders merge) or {label, children?, note?} nodes; folders fold. |
| Json | Collapsible JSON explorer for an inline value (object, array, or a string holding JSON); the user can copy any path or value. |
| Diff | One file's unified diff (a patch with ---/+++ and @@ hunks); language names the file type when the patch has no file headers. |
| Compare | Before and after, or reference against candidates: images side by side, as a wipe, a blink or the pixels that changed; the first image is the reference. |
| Parts | A line drawing you explore part by part: press the wheel of a bike and it lights up, with its text under the drawing. |
| Hotspots | Numbered pins on an image (https URL or thread file path); selecting a pin shows its text. |
| Sources | Numbered list of cited web pages, matching [1], [2] in the text; opens them in BB's browser. |
| Entity | A product, place, person or organisation at a glance: facts is an object of label to value; image is an https URL or thread file path. |

### Workspace files

| Component | What it does |
| --- | --- |
| Snippet | Lines from..to (1-based, inclusive; omit for the whole file) of a file, numbered and highlighted, with a link that opens it at those lines. |
| File | A compact link to one workspace or thread-storage file that opens it in BB, optionally at a line. |
| FileImage | An image file (png, jpg, gif, webp, svg, avif) from the workspace or thread storage, at its natural aspect ratio. **Mark a part** lets the user box or point at parts of it, note what is wrong and put that in their message. |
| Video | A video or audio recording to play and seek, from the thread's files (streamed, so any size) or an https URL. |
| Logs | Build or server output: source is a log file path or the text itself (ANSI and JSONL fine); errors and warnings counted and jumpable. |
| StackTrace | An error and its stack (JS/TS, Python, Java/Kotlin, Go, Rust, Ruby): trace is the printed text or a file path. |
| Transcript | Transcripts compared word by word: the first track is the reference; each other track gets its word error rate and its substitutions, deletions and insertions marked. |
| LiveFile | A card whose program is in a file: the agent edits the file and the same card changes in place, keeping what you typed. For a status, a plan, or a card kept in git. |
| Review | A document, from a file or as text, the user comments on line by line; the comments are sent together, or the document is approved. A comment follows its words when the file changes. |
| Alert | Tells you when a number passes a limit, through bb's own notifications. Works in the file of a pinned LiveFile card, checked every 15 seconds. |
| Feed | A live card that another bb plugin offers. |

### Tables

Every table sorts by a click on a header (a second click turns the order round, a third brings back the original one), copies to a spreadsheet and saves as CSV. A table over 10 rows has a search box. Figures sort by what they are worth, so `$900` comes before `$1.2K`.

A forecast can show its doubt: `Focus` on a line chart shades between a low and a high value. A chart that has no value for a point says so, since it draws it as 0.

### Data from a file

Any chart, table or figure can read its values from a CSV, TSV, JSON or JSON Lines file in the thread's workspace, its storage or `/tmp`, so the agent does not retype numbers:

```
root = Stack([total, chart])
sales = Query("file", {path: "$BB_THREAD_STORAGE/sales.csv"})
total = TextContent("$" + @Sum(sales.rows.revenue), "large-heavy")
chart = LineChart(sales.rows.month, [Series("Revenue", sales.rows.revenue)])
```

Under the card a line names the file, which opens in bb, and with `from: "..."` the command or SQL that made it. A file that can't be read is said on the card. One over 10,000 rows is refused, never cut, so a total is never half a total. The agent's block check reads the file too and lists its columns when a name is wrong.

**Settings.** *How often agents use cards* can be turned down to less often, or only when you ask. *Animate cards* off shows every card in its final state at once. *Your accent colour*, *Your chart colours* and *The font of cards* give every card your own style; a card whose agent gave it a look keeps that look. *Step back for these plugins* takes the names of other plugins that draw, such as `genui`: while one is on, agents are not told about cards, and those already in a thread still draw. *Web lookups* off stops Map and ImageSearch from fetching anything.

Files open as cards too. Click a CSV and it is a table you can sort and search, 50 rows to a page; a JUnit XML report, an `lcov.info` or an `.openui` file opens as the card a reply shows for it. Any other file, and a CSV that can't be read as rows, opens in bb's own preview. To always have bb's preview, choose it in **Settings → Files**.

### Reports

| Component | What it does |
| --- | --- |
| Tests | Test results, failures first with message and file:line. |
| Findings | Lint, type-check or review findings grouped by file. |
| Coverage | Code coverage totals and files worst first. |
| Dependencies | Outdated packages by major/minor/patch gap and vulnerabilities by severity. |
| Pipeline | A CI run: jobs and steps with status and durations, failures open. |
| Benchmark | Before/after measurements with the change in words, judged by `better` (default lower). |
| Waterfall | Timings as bars on a shared time axis: spans inline (start and duration in `unit`, default ms; depth indents) or a HAR file from the thread. |
| Provenance | What reached live, stage by stage from source, with facts (branch, sha, build, device...). |

### bb project

| Component | What it does |
| --- | --- |
| Changes | Files changed in this thread's environment with +/- counts, each opening its diff. |
| Commits | This branch's commits since its base branch, newest first; each opens the files it changed. |
| PullRequest | This thread's branch's GitHub pull request, live: title and link, state, checks, review and merge state. |
| Threads | Live status of BB threads: title, status, opens the thread, and Stop (with a second click to confirm) on a working one. |
| Environments | This project's environments (checkouts and worktrees): branch, its live threads, uncommitted and ahead counts, pull request. |
| ContextUsage | How full the thread's context window is, live: tokens used, where it compacts, the largest parts. |

### Maps, media and sandbox

| Component | What it does |
| --- | --- |
| Map | OpenStreetMap map with numbered pins and a list of the places. |
| ImageSearch | A freely licensed, credited photo from Wikimedia Commons for a short description. |
| App | A small self-contained HTML, CSS and JS page run in a sandboxed frame with no network. It keeps what it saves with `bbui.set`, and can be saved as a file from the card's More menu. |
| Shader | A Shadertoy-style GLSL fragment shader: define void mainImage(out vec4 fragColor, in vec2 fragCoord); iTime, iResolution and iMouse are provided. |

### Developer tools

| Component | What it does |
| --- | --- |
| Regex | A live regex tester: edit the pattern, flags and samples and see matches and capture groups. Matches run in a worker with a time limit (where the host allows workers), so a runaway pattern stops instead of freezing the chat. |
| Cron | Explains a cron schedule: each field labelled, a plain-English reading and the next runs. |
| Request | An HTTP request and its response: method, URL, headers, body, status and timing, with Copy as curl. Credential headers are masked on screen. |
| Shortcuts | Keyboard shortcuts drawn as keys, grouped, with a Mac or Windows and Linux toggle. |
| AnnotatedCode | Code explained line by line: numbered markers on the lines, notes beside the code. |
| Contrast | WCAG contrast check for colour pairs: a preview, the ratio and pass or fail for AA and AAA. |
| Command | A one-line shell command you run yourself: a button types it in a terminal of the thread, and nothing runs until you press Enter there. A command with several lines, hidden characters or over 1,000 bytes is refused. |

### Everyday tools

| Component | What it does |
| --- | --- |
| TimeZones | One moment across cities with working hours shaded and a shared scrubber; Propose this time puts it in the message box. |
| Checklist | A list the user ticks off, in sections with progress; Share progress puts what is done in the message box. |
| TierList | A ranking in tiers (S, A, B...) the user can rearrange and send back. |
| Draft | An email or chat message the user edits in place, copies, or hands back as their version. |
| Redline | Suggested edits to prose as tracked changes the user accepts or rejects one by one, then uses. |
| FeatureMatrix | Products or plans compared feature by feature, with an Only differences toggle. |
| Recipe | A recipe with a servings stepper that rescales every amount, tickable ingredients and steps. |
| Quote | A large pull quote with attribution and a link to the source. |
| Countdown | Time left until a moment, ticking while on screen, with its local date; then how long ago it passed. |
| Podium | The top three on a podium, then the rest as a ranked list; ties share a rank. |

### Graphs and ranks

| Component | What it does |
| --- | --- |
| Sunburst | A hierarchy as rings, e.g. budget or bundle size; click a ring to zoom into it. |
| NetworkGraph | Nodes and links you can drag, e.g. services or people; hovering a node lights up its neighbours, clicking one can ask about it. |
| Chord | Flows between groups around a circle, e.g. team handoffs or plan changes. |
| Bump | How rankings change over time, from ranks or from values ranked per period. |
| Beeswarm | Every data point as a dot spread by value, one row per group, with the median marked. |
| Ridgeline | Many distributions as overlapping ridges, one row per group, medians marked. |
| Streamgraph | How a mix changes over time, as layers flowing around a centre line. |
| CirclePack | A hierarchy as nested bubbles; click a group to zoom in. |
| WordCloud | Terms sized by weight; clicking a word can ask about it. |

### Design and layout

| Component | What it does |
| --- | --- |
| Bento | Mixed-size tiles for a summary: a big figure, a chart, a quote, a short list. |
| Mockup | A browser, phone, laptop or window frame around a screenshot or live content such as an App. |
| Terminal | A shell session shown whole; replay it typed out, step through it and copy the commands. |
| Easing | A CSS easing curve to see and tweak: drag the handles, pick a preset, run a dot, copy the CSS. |
| TypeSpecimen | Fonts and a type scale previewed with real text, and a heading over body pairing. |
| Moodboard | Images, colours and words on one board to set a visual direction. |

### Expressive

Eye-catching motion for showcase and celebration moments, at most one per reply. Motion starts after the reply finishes, loops can be paused and stop off screen, and people who ask for reduced motion see the finished still state. Quiz and Checklist also take `celebrate` for confetti on a perfect score or a finished list.

| Component | What it does |
| --- | --- |
| CountUp | Headline figures that count up once when they come into view. |
| Marquee | Logos, names or short quotes scrolling in a loop. |
| Beams | Services joined to a central hub by lines a light runs along. |
| Spotlight | Feature cards lit by a light that follows the cursor, with an optional tilt. |
| Hero | A launch-style heading with an animated gradient border and action buttons. |
| Celebrate | A milestone message with a short burst of confetti. |
| Typewriter | A line or two that type themselves once when shown. |
| Orbit | Names or logos circling a centre on one or two slow rings. |

### Looks

| Component | What it does |
| --- | --- |
| Look | Gives one reply a look of its own: a preset (aurora, sunset, mono, control-room, pastel, editorial, terminal) and/or an accent, series colours, fonts (five bundled display faces, loaded only when named), light or dark, density and a card style (glass, gradient, tint, edge, glow, hero or bare). |

### Build your own

When no component fits, the agent draws one from boxes, text and shapes styled by its own CSS, scoped to the block so it can't touch the rest of the chat and can't load anything.

| Component | What it does |
| --- | --- |
| Box | A box with classes for the block's Style, holding Boxes, Spans, Shapes or any component; can bind a click to a variable or send a message. |
| Span | Text or a number with classes, formatted as a number, compact, percent or money. |
| Shape | An SVG path for what CSS can't draw. |
| Style | The block's own CSS for its Boxes, Spans and Shapes. |
| Define | Draws a view and saves it for later replies in the thread. |
| Use | Draws a component saved earlier in the thread with Define, with new data. |

## Install

Add this repo as a marketplace, then install from it:

```sh
bb marketplace add git:github.com/ahsan7162/bb-plugin-openui@main
bb plugin install openui@ahsan7162
```

Or install it directly:

```sh
bb plugin install git:github.com/ahsan7162/bb-plugin-openui@main
```

## Offer a card from your plugin

Register an RPC method named `openui.feed.v1`, discoverable, with input `{ threadId, name }` and output `{ program }`: a whole openui-lang program. `Feed("your-plugin-id", "name")` draws it and asks again every 10 seconds while it is on screen. The method must change nothing; it is the only one a card can call.

## Develop

```sh
npm install
bb plugin install .   # register this checkout
bb plugin dev         # rebuild and reload on save
npm test
```
