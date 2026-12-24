# OpenUI Artifacts: plan

A new, separate bb plugin (working name `bb-plugin-openui-artifacts`). People build dashboards
and small tools by prompting; each one opens in its own panel, stays interactive, refreshes its
own data, and is changed by prompting again. Artifacts are written in OpenUI Lang.

Status: design only. Nothing here is built. Section 12 lists what was checked and what was not.

Decisions already made

- A completely new release. No code or components are shared with the OpenUI Live Replies plugin.
- Read-only. The plugin never writes to any outside system, and a program has no way to write.
- Tokens are kept in the operating system's secure store: Keychain on macOS, Credential Manager
  on Windows.
- Nothing about the author or the author's employer goes into the plugin: not in its code,
  examples, prompts, tests, screenshots or listing (section 14).

## 1. Goals and non-goals

Goals

- Prompt to artifact: "build me a dashboard of X" produces a saved, reopenable artifact.
- Maximum interactivity without the model: filters, computed values, drill-down, live data.
- Maximum customizability: own theme per artifact, a full component set, free HTML/JS where
  components are not enough.
- Using an artifact costs no model calls. Only creating or changing one does.
- Safe by default: read-only data, and no model-written code runs unless the user approved it.

Not in the first version

- Any write action: no write tools, no forms that submit to a system, no stored notes.
- Exporting an artifact as a standalone web page, or sharing it with other people.
- Browser sign-in (OAuth) for the plugin's own connections.
- Scheduled refresh while no one has the artifact open.
- Running scripts for threads whose environment is on another machine.

## 2. What the user sees

1. They ask an agent for a dashboard or tool.
2. The agent gathers the data and saves an artifact. The reply shows a small card.
3. Clicking the card opens the artifact in bb's side panel, full height.
4. Filters, tabs and inputs respond instantly. Clicking a row or bar opens its details. Live data
   reloads on open, on a filter change or on a timer.
5. "Add a chart by region" or "make it dark green" changes the same artifact; the open panel
   redraws. Older versions stay available.
6. An Artifacts page lists every artifact, so one can be reopened without finding its thread.
7. Each artifact shows how it refreshes: "refreshes itself" or "Refresh asks the agent".

## 3. What an artifact is

| Part | What it holds |
| --- | --- |
| Program | One OpenUI Lang program: layout, state, computed values, queries. No data typed in where a source exists. |
| Theme | Optional colours, fonts, radius and chart palette. Without one it follows bb's theme. |
| Sources | Named read-only data sources the program may query (section 7). |
| Versions | Every save is a new version. The panel can show any of them. |
| Origin | The thread and environment it was made in, used for file, git and script sources. |

The panel itself remembers the user's last filter choices per artifact. That is the only thing
kept between opens, and the program has no say in it.

## 4. Architecture

```mermaid
flowchart LR
  U[User prompt] --> A[Agent]
  A -->|artifact_save / artifact_get / artifact_sources| S[Plugin server]
  S --> DB[(SQLite: artifacts, versions, approvals, connections)]
  S --> K[(OS secure store: tokens)]
  S -->|realtime ping| P[Artifact panel]
  P -->|rpc: source_run| S
  S --> R1[MCP connections, read-only tools]
  S --> R2[Approved scripts]
  S --> R3[Built-in reads: files, git, PR]
  P -->|prompt for a change or refresh| A
```

Plugin server

- Store: the plugin's own SQLite database (`bb.storage.database()` with `bb.storage.migrate`).
  It holds artifacts, versions, script approvals and connection records. Never tokens.
- Agent tools (three, to keep the always-on prompt small):
  - `artifact_save`: create, replace, or patch by named statements (OpenUI's `mergeStatements`).
    Parses the program against the component schema first; errors go back to the agent.
    Rejects any program that contains `Mutation`.
  - `artifact_get`: the current program, theme and sources, for editing.
  - `artifact_sources`: what data the plugin can reach (connections and their read-only tools,
    built-ins), with a sample result each, and a way to try one query through the plugin.
- RPC for the browser: list and read artifacts, `source_run`, approvals, connections.
- Realtime: `bb.realtime.publish` after each save so open panels redraw.

Browser

- Card: a tiny code fence in the reply that names the artifact and opens the panel.
- Panel: a side-panel tab (`app.slots.experimental_tab`, opened with the artifact id). Renders with
  OpenUI's `Renderer`, the artifact's theme, and a `toolProvider` that calls `source_run`.
  Pauses refresh while the tab is hidden (`experimental_useTabVisible`).
- Gallery: a page (`app.slots.navPanel`) listing all artifacts.
- Dialogs: approve a script, import a connection, enter a token.

## 5. Components

Nothing comes from the OpenUI Live Replies plugin. The set has two parts.

Base: OpenUI's dashboard library (`@openuidev/dashboard-library`, MIT, 45 components, not used
by the other plugin). It already covers the bulk of what a dashboard needs, so it is taken as
is instead of being rebuilt.

| Group | Components |
| --- | --- |
| Structure | Dashboard (root), Section, Row, Card |
| Filters | FilterBar, PeriodPicker, DateRangeFilter, ChipFilter, SelectFilter, MultiSelectFilter, CompareToggle |
| Metrics | Kpis, Kpi, Trend, Progress, Split, States, Stat, KeyValues, KeyValue, Goal |
| Tables | Table, Column |
| Trends | TimeSeries, Series, Reference, Marker, SmallMultiples, StatusTimeline |
| Comparison | Bars, Leaderboard, Dumbbell, Distribution, Intervals |
| Composition | Donut, SegmentedBar, Treemap, Waterfall |
| Flow | Funnel, Flow |
| Relationships | Scatter, Heatmap, Cohorts |
| Maps | GeoMap, PointMap |

New components, designed and built for this plugin. These cover what an artifact needs beyond
charts: navigation, drill-down, records from systems like Jira and Dynatrace, explanation, and
free-form content. All are display or view controls; none can write.

| Component | What it does | Release |
| --- | --- | --- |
| Tabs, Tab | Several views in one artifact, e.g. Overview, Errors, Slow queries | First |
| Drawer | A details panel that opens for the selected row, bar or record | First |
| SearchBox | Type to filter any list or table | First |
| Toggle | An on/off view option, e.g. "only failing" | First |
| Slider | A number the user drags, e.g. a threshold or "top N" | First |
| RecordList, Record | Items from a system: title, status, owner, age, link. Selecting one sets state | First |
| Badge | A coloured status word: Open, Critical, Passed | First |
| LinkOut | Opens the item in its home system (Jira issue, Dynatrace problem) | First |
| Markdown | Written explanation between the charts | First |
| Callout | A highlighted note: info, warning, error, success | First |
| Freshness | "Updated 2 minutes ago" for a source, with its refresh mode | First |
| Empty | What to show when a source returns nothing, with the reason | First |
| Frame | Free HTML, CSS and JS in a sandboxed frame with no network; receives source data | First |
| AskAgent | A button that sends a prompt about what is on screen, e.g. "explain this spike" | First |
| RefreshButton | Re-runs the artifact's sources now | First |
| Collapsible | A section that folds away | Later |
| NumberInput | A typed number for what-if calculations | Later |
| EventFeed | Deploys, incidents and alerts in time order | Later |
| LogView | Log lines with level filter and search | Later |
| Insight | A finding the agent wrote, with severity and the evidence it points to | Later |
| Code, JsonTree | Source text and raw JSON, folded | Later |
| Diagram | Flowcharts and sequences from Mermaid | Later |
| Image | A picture from the thread's files | Later |

Panel chrome is not part of a program: title, version switcher, refresh mode, loading and error
states for queries.

## 6. Interactivity and customizability

| Layer | What it gives | Model call |
| --- | --- | --- |
| State (`$variables`) | Filters, toggles, sliders, tabs and selection bound two-way | No |
| Computed values | Filter, count, average, round, conditionals over the data | No |
| `Query(name, args, defaults, refresh)` | Live data on open, on state change, on a timer | No |
| Drill-down | Selecting a record or bar sets state; a Drawer shows its details | No |
| `Frame` | Anything the components cannot draw | No |
| Ask the agent | Any element can send a prompt that changes or explains the artifact | Yes |

Customizing: theme per artifact; any layout the components allow; `Frame` for the rest.

`Mutation` is removed from the language for this plugin. A program that uses it is refused when
saved.

Difference from Claude artifacts: the top level is OpenUI Lang, not free React. In return,
programs are validated before saving, stream while written and can be themed. Free code is
confined to `Frame`.

## 7. Data: three read-only routes

The browser never names a command or a tool. It only names a source the artifact declared; the
server looks that source up and runs it.

| Route | Used when | Model call per refresh | Runs model-written code |
| --- | --- | --- | --- |
| 1. Connector (MCP) | A connection the plugin holds has a read-only tool for the data | None | No |
| 2. Approved script | No connector covers it and the user approved the script | None | Yes, approved and pinned |
| 3. Agent refresh | Neither is available; the user clicks Refresh | One | No |

Built-in reads (thread files, git, pull request state) are always available and behave like
route 1. Route 3 has the agent fetch the data and hand it to the plugin, which stores it as that
source's latest result, so the layout is never rewritten on refresh.

How a route is chosen (no setup needed before asking for a dashboard)

1. The agent builds the first version with the tools it already has. The artifact works at once,
   on route 3.
2. On save, the plugin looks for a way to refresh without the agent, in this order: a connection
   it already holds; a matching server found in the user's existing MCP config, offered as a
   one-click import; an approved script; otherwise it stays on route 3.
3. The artifact shows its mode and offers an upgrade when a better route becomes possible.

Connections

- The plugin holds its own MCP connections. bb's plugin SDK gives plugins no access to the
  agent's connectors, and a sign-in held by the agent is never copied.
- Discovery reads local MCP config (Claude Code's `~/.claude.json`, a project's `.mcp.json`).
  Importing is an explicit click per server.
- Reusable: local-command servers, and web servers that take a token or need no sign-in.
  Not reusable: servers needing browser sign-in, and connectors hosted on the user's Claude
  account (they are in no local file).
- Only tools the server marks read-only (`readOnlyHint`) can ever be called. At import the user
  sees that list and confirms it. No setting allows a write tool.

Scripts

- Stored with the artifact. Arguments from the dashboard arrive as JSON on standard input,
  never pasted into the command text.
- Run in the artifact's origin environment, with a time limit, an output size limit and a
  minimum refresh interval.
- Never run before approval. Approval applies to that exact text (by hash).

Script approval dialog

The dialog is built so that approving without reading takes effort.

| Part | What it shows or does |
| --- | --- |
| Warning banner | "This script will run on your computer every time this dashboard refreshes. The plugin cannot limit what it does. Read it before you approve." Always shown, in the warning colour. |
| Why it exists | One line from the agent on what the script fetches, and which dashboard asked for it. |
| What it gets | The folder it runs in, how often it will run, and the names of any tokens passed to it (never their values). |
| The script | The whole text, never shortened or folded. |
| Flagged lines | Lines that look like they delete, overwrite, upload, install, change permissions or run downloaded code are highlighted, each with a short reason. A note says the check is a help and that no flags does not mean safe. |
| Changes | For an edited script, the differences from the approved version are shown first. |
| Buttons | "Don't run" is the default. "Approve" stays off until the script has been scrolled to its end, and, when lines are flagged, until a box "I have read the flagged lines" is ticked. |

Rules around it

- One script, one approval. No "approve all" and no "always allow".
- Only a click in this dialog approves. The agent has no tool or message that can approve, and a
  program cannot open the dialog pre-approved.
- Declining is safe: the artifact stays on agent refresh.
- An approved artifact carries a "runs a script" badge. From it the user can read the script
  again and withdraw approval at any time.

Examples

| System | First version | Self-refresh |
| --- | --- | --- |
| Dynatrace | Agent's Dynatrace connector | Plugin connection with an API token, or an approved script |
| Jira | Agent's Atlassian connector | Plugin connection with an API token, or an approved script |
| Database | Agent's data connector or CLI | A database MCP server, or an approved read-only query script |

## 8. Tokens

- Stored only in the operating system's secure store, on the machine where the bb server runs:
  Keychain on macOS, Credential Manager on Windows, the Secret Service keyring on Linux.
- Preferred way: one cross-platform keyring library (`@napi-rs/keyring`, MIT) that talks to all
  three. Fallback if a native library cannot be bundled into a bb plugin: the system's own
  tools (`security` on macOS, Windows data protection through PowerShell).
- The database holds only the name of the keychain entry. Tokens never appear in a program, a
  script, an artifact record, a log, or anything sent to the browser or the model.
- At run time the server reads the token and passes it as a request header or an environment
  variable to that one call.
- If the machine has no secure store (for example a Linux server with no keyring), connections
  that need a token are unavailable there. The plugin does not fall back to a plain file.
- Deleting a connection deletes its keychain entry.

## 9. Safety rules

Read-only, and what enforces it

| Path | What stops a write |
| --- | --- |
| The program | `Mutation` is refused at save; no component submits anything |
| Connectors | Only tools marked read-only are callable; the user confirms the list at import |
| Built-in reads | Fixed read functions in the plugin |
| `Frame` | Sandboxed, no network, no access to the page around it |
| Scripts | Cannot be enforced by the plugin. The controls are the approval dialog (section 7), which warns, flags risky lines and makes the user read the exact text, and read-only credentials |

Two honest limits: a server's read-only mark is that server's own claim, and an approved script
can do whatever its text says. Read-only credentials are the real guarantee for both.

Other rules

- Programs are data, not code: parsed and validated, never evaluated as JavaScript.
- Every `source_run` is checked server-side against the artifact's declared sources.
- Limits on every run: time, output size, refresh frequency, rows shown.
- Reading another tool's MCP config and importing from it always needs a user click.

## 10. AI usage

| Action | Model usage | Rough size |
| --- | --- | --- |
| Plugin installed, not used | Short always-on instruction each turn | 150 to 300 tokens if kept to a pointer |
| Create an artifact | One agent turn | Program: 1k to 3k output tokens, more with `Frame` |
| Validation fails | One extra write | Another 1k to 3k output |
| Open, reopen, filter, drill down, live refresh | None | 0 |
| Change by prompt | One agent turn | Small with patch edits; a full rewrite repeats the program |
| Agent refresh (route 3) | One agent turn | Mostly the data fetch |

Three choices keep it low: data stays out of the program; edits are patches of named statements;
the full authoring guide and component signatures are served on demand, not in the always-on
prompt. Figures are estimates, not measurements.

## 11. Build order

Each milestone ends with something a person can use and one check that proves it.

| # | Milestone | Contains | Check |
| --- | --- | --- | --- |
| 0 | Small tests of the unknowns | The eight items in section 12 | A throwaway plugin shows each one working or not |
| 1 | Static artifact | Store, `artifact_save`, `artifact_get`, card, panel, live redraw, the base library | Agent saves a dashboard; it opens in the panel; a second save redraws it |
| 2 | Interactive and customizable | State, computed values, theme per artifact, patch edits, versions, gallery, the first-release new components | A filter and a drill-down work with no model call; "make it green" produces version 2; version 1 still opens |
| 3 | Built-in sources and agent refresh | File, git and PR sources; Refresh button; mode label; Freshness | A dashboard over a JSON file updates when the file changes |
| 4 | Connectors | Plugin MCP connections, discovery and import, tokens in the OS secure store, `artifact_sources`, read-only filter | A dashboard queries an imported server on a timer with no model call; the token is only in the keychain |
| 5 | Approved scripts | Script sources, approval dialog with warning and flagged lines, hash pinning, limits, "runs a script" badge | An edited script is refused until approved again; Approve stays off until the script is read to the end |
| 6 | Privacy check after the build | The full check in section 14, run on the finished plugin: source, built bundle, commit history, screenshots, video, listing | Every item on the section 14 checklist passes; any hit is fixed and the whole check is run again |
| 7 | Ship | Listing, overview with costs, screenshots from invented data, marketplace submission. Starts only after milestone 6 passes | Installs clean from the marketplace |
| 8 | Later components | Collapsible, NumberInput, EventFeed, LogView, Insight, Code, JsonTree, Diagram, Image | Each renders from a real source |

Milestones 1 to 3 already give prompt-built, interactive, reopenable dashboards. 4 and 5 add
refresh without the model for outside systems.

## 12. Checked and not checked

Checked by reading the installed SDK and OpenUI package files

- Side-panel tabs with parameters and the thread id: `app.slots.experimental_tab`.
- Plugin pages: `app.slots.navPanel`.
- Server to browser pings: `bb.realtime.publish`, `useRealtime`.
- Plugin SQLite database with migrations.
- Running a process from the plugin server: `experimental_execHostFile`, `experimental_spawnHostProcess`.
- Tab visibility: `experimental_useTabVisible`.
- OpenUI `Renderer` takes a `toolProvider` that is either a map of functions or an MCP client;
  `Query` with a refresh interval and `mergeStatements` exist.
- The plugin SDK exposes no MCP servers to plugins.
- `@openuidev/dashboard-library` 1.0.1 exports its library, prompt options, examples and a
  theme provider with light and dark overrides; component names as listed in section 5.
- `@napi-rs/keyring` 2.1.2 exists on npm; macOS has the `security` keychain tool.

Not checked: milestone 0 tests these

1. An inline card in a reply can open the side panel.
2. A realtime ping reaches an already open panel.
3. A script can be run in the thread's environment folder, and what happens for remote environments.
4. An MCP client can be bundled and connected from a plugin server.
5. A native keyring library can be bundled into a bb plugin and can reach the keychain from the
   bb server process, on macOS and Windows.
6. The dashboard library renders inside bb, accepts a full custom theme, and can be extended with
   the new components in one library.
7. The dashboard library's Table and charts can report a selection, which drill-down needs.
8. The unit of `Query`'s refresh interval, and the exact shape of arguments passed to `toolProvider`.

## 13. Open decisions

1. Name and listing text.
2. Whether Linux is supported for token-based connections in the first release.

## 14. Nothing personal or company-specific in the plugin

The plugin is published for anyone to install, so it must carry nothing that belongs to the
author or the author's employer. This document follows the same rule and names neither.

What never goes into the repository or the published plugin

| Kind | Examples |
| --- | --- |
| Identity | Real names, email addresses, usernames, account or tenant ids |
| Company | The employer's name, product names, team names, internal project names |
| Infrastructure | Internal web addresses, hostnames, server and connection names, database and table names |
| Secrets | Tokens, keys, passwords, cookies, even expired ones |
| Real data | Query results, issue titles, metrics, logs or file paths taken from real systems |

How each part of the plugin stays clean

- Code and defaults: no connection, address or source is built in. Every connection is added by
  the person using the plugin, on their own machine.
- Agent prompt and examples: use only made-up systems and made-up numbers (an invented shop, an
  invented service). No example is copied from a real dashboard.
- Tests and fixtures: invented data only. Nothing recorded from a real system.
- Screenshots, demo video and listing: made from an artifact built on invented data, in a clean
  bb profile with no real threads, projects or connections visible.
- Package details: author and copyright fields use a public identity the author chooses, not a
  work one. Commits use a no-reply address.

What stays on the user's machine at run time

- Artifacts, versions, approvals and connection records live only in the plugin's local database.
- Tokens live only in the operating system's secure store.
- Discovery reads the user's MCP config when asked and keeps what it finds locally. Nothing it
  reads is written into the plugin's files.
- The plugin has no telemetry and never contacts a server of the plugin author's. The only
  outside calls are to sources the user connected.

The check after the plugin is built (milestone 6)

This is its own step, done once the plugin is finished and before anything is published. It is
run on the final files, not on work in progress. Nothing ships until every line passes.

| # | What is checked | How | Passes when |
| --- | --- | --- | --- |
| 1 | Source files | Scan for the forbidden-word list: the employer's name, internal domains, personal names and addresses. The list is kept outside the repository, so the repository does not name them either | No match |
| 2 | Built bundle | The same scan over the build output that the marketplace distributes | No match |
| 3 | Commit history | The same scan plus a secret scan over every commit, including messages and author details | No match, no secret |
| 4 | Agent prompt and examples | Read through: every system and number is invented | Nothing real |
| 5 | Tests and fixtures | Read through: no recorded real responses | Nothing real |
| 6 | Screenshots and video | Looked at one by one, the video frame by frame where real windows could appear | No real thread, project, connection or name visible |
| 7 | Listing and package details | Author, copyright, links and descriptions | Public identity only |
| 8 | A fresh install | Install the built plugin in a clean bb profile and open its database, settings and connections | All empty: no artifact, connection or token arrives with the plugin |
| 9 | Outside calls | Run the plugin with no connections and watch its network use | It contacts nothing |

If anything is found

- Fix it at the source, then run the whole check again from line 1.
- A hit in the commit history means the history is rewritten before the repository is made
  public. Deleting the text in a later commit is not enough.
- A real token found anywhere is treated as leaked: it is revoked and replaced.

Kept clean afterwards

- The scan of lines 1 to 3 runs on every commit to the public repository and fails it on a match.
- The full check is repeated before each new release.

During development, real connections are used only on the author's machine for trying things
out. Nothing produced that way (saved artifacts, test output, captures) is committed.
