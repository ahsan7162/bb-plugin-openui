# Components

On top of OpenUI's standard library (cards, tables, charts, forms, tabs and more), the plugin adds the components below.
To see any of them live and change it by hand, turn on [the Playground](using-cards.md#the-playground).

[Numbers and charts](#numbers-and-charts) · [Inputs and learning](#inputs-and-learning) · [Time and planning](#time-and-planning) · [Structure and media](#structure-and-media) · [Workspace files](#workspace-files) · [Reports](#reports) · [bb project](#bb-project) · [Maps, media and sandbox](#maps-media-and-sandbox) · [Developer tools](#developer-tools) · [Everyday tools](#everyday-tools) · [Graphs and ranks](#graphs-and-ranks) · [Design and layout](#design-and-layout) · [Expressive](#expressive) · [Looks](#looks) · [Build your own](#build-your-own)

## Numbers and charts

<img width="3200" height="2000" alt="Three gauges over a signup funnel with its biggest drop marked" src="screenshots/numbers.webp" />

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

Diagrams are drawn by bb, in your theme:

<img width="3200" height="2000" alt="A flowchart from pull request to production, over a sequence diagram of a sign-in" src="screenshots/diagrams.webp" />

Versus sets two options against each other, and Simulation plays a change step by step:

<img width="3200" height="2000" alt="Postgres and DynamoDB compared with mirrored bars, and a recommendation" src="screenshots/versus.webp" />

<img width="3200" height="2000" alt="Two curves of a spreading rumour, stopped at day 26 of 60" src="screenshots/simulation.png" />

## Inputs and learning

<img width="3200" height="2000" alt="A quiz question and a deck of flashcards" src="screenshots/learning.webp" />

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

<img width="3200" height="2000" alt="Seats and price steppers beside monthly and yearly totals with their change" src="screenshots/what-if.webp" />

## Time and planning

<img width="3200" height="2000" alt="A roadmap with a line for today over a board with four columns" src="screenshots/planning.webp" />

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

<img width="3200" height="2000" alt="Three job queues ranked by four weighted criteria, with a button to pick the leader" src="screenshots/decision.webp" />

## Structure and media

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

## Workspace files

<img width="3200" height="2000" alt="A diff with its colours over a build log with its error and warning counted" src="screenshots/code-and-logs.webp" />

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

## Reports

<img width="3200" height="2000" alt="A test run with its failure open, over a CI run with one failed job" src="screenshots/reports.webp" />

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

## bb project

| Component | What it does |
| --- | --- |
| Changes | Files changed in this thread's environment with +/- counts, each opening its diff. |
| Commits | This branch's commits since its base branch, newest first; each opens the files it changed. |
| PullRequest | This thread's branch's GitHub pull request, live: title and link, state, checks, review and merge state. |
| Threads | Live status of BB threads: title, status, opens the thread, and Stop (with a second click to confirm) on a working one. |
| Environments | This project's environments (checkouts and worktrees): branch, its live threads, uncommitted and ahead counts, pull request. |
| ContextUsage | How full the thread's context window is, live: tokens used, where it compacts, the largest parts. |

## Maps, media and sandbox

| Component | What it does |
| --- | --- |
| Map | OpenStreetMap map with numbered pins and a list of the places. |
| ImageSearch | A freely licensed, credited photo from Wikimedia Commons for a short description. |
| App | A small self-contained HTML, CSS and JS page run in a sandboxed frame with no network. It keeps what it saves with `bbui.set`, and can be saved as a file from the card's More menu. |
| Shader | A Shadertoy-style GLSL fragment shader: define void mainImage(out vec4 fragColor, in vec2 fragCoord); iTime, iResolution and iMouse are provided. |

## Developer tools

| Component | What it does |
| --- | --- |
| Regex | A live regex tester: edit the pattern, flags and samples and see matches and capture groups. Matches run in a worker with a time limit (where the host allows workers), so a runaway pattern stops instead of freezing the chat. |
| Cron | Explains a cron schedule: each field labelled, a plain-English reading and the next runs. |
| Request | An HTTP request and its response: method, URL, headers, body, status and timing, with Copy as curl. Credential headers are masked on screen. |
| Shortcuts | Keyboard shortcuts drawn as keys, grouped, with a Mac or Windows and Linux toggle. |
| AnnotatedCode | Code explained line by line: numbered markers on the lines, notes beside the code. |
| Contrast | WCAG contrast check for colour pairs: a preview, the ratio and pass or fail for AA and AAA. |
| Command | A one-line shell command you run yourself: a button types it in a terminal of the thread, and nothing runs until you press Enter there. A command with several lines, hidden characters or over 1,000 bytes is refused. |

## Everyday tools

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

## Graphs and ranks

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

## Design and layout

| Component | What it does |
| --- | --- |
| Bento | Mixed-size tiles for a summary: a big figure, a chart, a quote, a short list. |
| Mockup | A browser, phone, laptop or window frame around a screenshot or live content such as an App. |
| Terminal | A shell session shown whole; replay it typed out, step through it and copy the commands. |
| Easing | A CSS easing curve to see and tweak: drag the handles, pick a preset, run a dot, copy the CSS. |
| TypeSpecimen | Fonts and a type scale previewed with real text, and a heading over body pairing. |
| Moodboard | Images, colours and words on one board to set a visual direction. |

## Expressive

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

## Looks

<img width="3200" height="2000" alt="Two cards with a look of their own: violet milestones and orange figures" src="screenshots/looks.webp" />

| Component | What it does |
| --- | --- |
| Look | Gives one reply a look of its own: a preset (aurora, sunset, mono, control-room, pastel, editorial, terminal) and/or an accent, series colours, fonts (five bundled display faces, loaded only when named), light or dark, density and a card style (glass, gradient, tint, edge, glow, hero or bare). |

## Build your own

When no component fits, the agent draws one from boxes, text and shapes styled by its own CSS, scoped to the block so it can't touch the rest of the chat and can't load anything.

| Component | What it does |
| --- | --- |
| Box | A box with classes for the block's Style, holding Boxes, Spans, Shapes or any component; can bind a click to a variable or send a message. |
| Span | Text or a number with classes, formatted as a number, compact, percent or money. |
| Shape | An SVG path for what CSS can't draw. |
| Style | The block's own CSS for its Boxes, Spans and Shapes. |
| Define | Draws a view and saves it for later replies in the thread. |
| Use | Draws a component saved earlier in the thread with Define, with new data. |
