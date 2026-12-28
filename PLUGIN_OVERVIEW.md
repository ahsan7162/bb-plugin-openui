## How it works

Agents put OpenUI Lang blocks in their replies wherever a picture beats a paragraph: numbers, comparisons, options, steps, a flow or a form. BB draws them inline with OpenUI's React library of cards, tables, charts, tabs and forms, restyled, plus about 130 components of this plugin's own in fifteen groups.

## What you get

- **Answers, not just charts**: Focus marks what a chart is about (a highlight, a target line, notes, a story in steps), with KPI tiles, insight cards and head-to-head comparisons. Click a point, slice, row, node or word to ask the agent about it.
- **Numbers and graphs**: gauges, sparklines, treemaps, heatmaps, funnels, Sankey flows, waffles, rings, candlesticks, sunbursts, network graphs, ridgelines, word clouds and Mermaid diagrams.
- **Decisions you can click**: weighted comparisons that re-rank live, options to pick from, and plans you approve before work starts. Your answer goes into your message box, together with any others, and you send it when ready.
- **Approvals and commands**: a risky change shows what it does, where and how to undo it before you say yes. A command you should run yourself is typed in a terminal for you, and runs only when you press Enter there.
- **Questions the agent waits on**: when it can't go on without your answer, the agent opens a form above the message box. Send it and the agent carries on at once, or skip it.
- **Cards that update in place**: a plan or the status of a long job lives in a file, and the card changes as the agent edits it. A changed plan asks for your approval again.
- **Pinned cards**: keep up to five cards above the message box, such as the status of a long job. One in a file can alert you when a number passes a limit.
- **A Playground** (off until you turn it on in the settings): a wall of every card, drawn live. Open one to use it, change its settings, look and numbers, and watch it arrive.
- **Tables you can use**: sort, search, copy and save as CSV, on every table.
- **Data from files**: charts, tables and totals read a CSV or JSON file directly, so the numbers are the file's own.
- **Planning and reports**: roadmaps, kanban boards, timelines, estimates, milestones, test runs failures first, findings, coverage, CI pipelines, benchmarks and waterfalls.
- **Code and BB project**: diffs, file snippets that open at the line, logs, stack traces, and the thread's changed files, commits and pull request. These follow changes while they are on screen.
- **Tools and learning**: what-if calculators, quizzes, flashcards, checklists, time zones, tracked-changes edits, a regex tester, a cron explainer, maps and sandboxed HTML apps.
- **Looks**: seven presets or your own accent, colours and fonts, with five bundled display faces loaded only when named.
- **Build your own**: when nothing fits, the agent draws a component from boxes, text and shapes with CSS scoped to the block, and can reuse it later in the thread.

Every finished block can be pinned, opened wide, copied as text or as an image, or saved as a web page. Blocks you watched stream in play a short entrance once; blocks from history show their final state. Agents fetch a component's details only when they need it, so the always-on prompt stays small.

The full component list and screenshots are in the [README](https://github.com/ahsan7162/bb-plugin-openui#readme).

## Requirements and costs

- BB 0.49 or later (uses the experimental code-fence renderer slot).
- About 3,000 tokens of instructions in each session a person reads. Worker threads get none.
- No OpenUI Gateway and no API key. Gateway's error correction is not used, so a block with no renderable root shows as code.
- Web lookups, on by default: Map sends place names to Photon and loads OpenStreetMap tiles, and Map and ImageSearch query Wikipedia and Wikimedia Commons. These services see your IP address and the request. Turn off the Web lookups setting and nothing is fetched.
- Blocks load the image URLs the agent writes, and source components load site icons from Google's favicon service. These see your IP address and the domains shown.
- A click writes the answer into your message box; nothing is sent until you send it. The agent can still look: `bb openui read` gives it what is filled in on the cards on screen, except a card with a password field, and you see a note when it does. Where the thread has no message box on screen, the click sends it.
- What you type, tick and answer in a block is kept in this browser, for the last 300 blocks, and does not follow you to another device. A block with a password field keeps nothing and hides its answer under the block, but the answer still goes into your message, where bb and the agent see it: do not type secrets there. Such a block carries a warning, and agents are told to ask for keys with `bb secret request`, bb's own form that writes them to a file the agent does not read. EditableTable edits are kept once you press Save.
- Pinned cards are kept in bb until their thread is deleted.
- An Alert is sent by bb's push-notifications plugin: to open bb windows with permission, and to phones you registered there, through its relay.
- Running it together with genui gives agents two UI languages and both prompts. Turn one off.
