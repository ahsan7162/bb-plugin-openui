## How it works

Agents put OpenUI Lang blocks in their replies wherever a picture beats a paragraph: numbers, comparisons, options, steps, a flow or a form. BB draws them inline with OpenUI's React library of cards, tables, charts, tabs and forms, restyled, plus about 130 components of this plugin's own in fifteen groups.

## What you get

- **Answers, not just charts**: Focus marks what a chart is about (a highlight, a target line, notes, a story in steps), with KPI tiles, insight cards and head-to-head comparisons. Click a point, slice, row, node or word to ask the agent about it.
- **Numbers and graphs**: gauges, sparklines, treemaps, heatmaps, funnels, Sankey flows, waffles, rings, candlesticks, sunbursts, network graphs, ridgelines, word clouds and Mermaid diagrams.
- **Decisions you can click**: weighted comparisons that re-rank live, options to pick from, and plans you approve before work starts. Your answer goes back to the agent as your next message.
- **Planning and reports**: roadmaps, kanban boards, timelines, estimates, milestones, test runs failures first, findings, coverage, CI pipelines, benchmarks and waterfalls.
- **Code and BB project**: diffs, file snippets that open at the line, logs, stack traces, and the thread's changed files, commits and pull request, live.
- **Tools and learning**: what-if calculators, quizzes, flashcards, checklists, time zones, tracked-changes edits, a regex tester, a cron explainer, maps and sandboxed HTML apps.
- **Looks**: seven presets or your own accent, colours and fonts, with five bundled display faces loaded only when named.
- **Build your own**: when nothing fits, the agent draws a component from boxes, text and shapes with CSS scoped to the block, and can reuse it later in the thread.

Every finished block can be opened wide or copied as an image. Blocks you watched stream in play a short entrance once; blocks from history show their final state. Agents fetch a component's details only when they need it, so the always-on prompt stays small.

The full component list and screenshots are in the [README](https://github.com/ahsan7162/bb-plugin-openui#readme).

## Requirements and costs

- BB 0.49 or later (uses the experimental code-fence renderer slot).
- About 3,000 tokens of instructions in each session a person reads. Worker threads get none.
- No OpenUI Gateway and no API key. Gateway's error correction is not used, so a block with no renderable root shows as code.
- Web lookups, on by default: Map sends place names to Photon and loads OpenStreetMap tiles, and Map and ImageSearch query Wikipedia and Wikimedia Commons. These services see your IP address and the request. Turn off the Web lookups setting and nothing is fetched.
- Blocks load the image URLs the agent writes, and source components load site icons from Google's favicon service. These see your IP address and the domains shown.
- Form input is not saved: it resets when the reply scrolls out of view or the thread reloads.
- Running it together with genui gives agents two UI languages and both prompts. Turn one off.
