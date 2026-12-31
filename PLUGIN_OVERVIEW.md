## How it works

Agents put OpenUI Lang blocks in their replies wherever a picture beats a paragraph: numbers, comparisons, options, steps, a flow or a form. BB draws them inline with OpenUI's cards, tables, charts and forms, restyled, plus this plugin's own components.

## What you get

- **Answers, not just charts**: a point marked, a target line, notes. Click a bar, row or node to ask about it.
- **Numbers and graphs**: gauges, treemaps, heatmaps, funnels, Sankey flows, network graphs, formulas and Mermaid diagrams.
- **Your answers together**: clicks and forms write into your message box. Answer several cards, then send once.
- **Approvals and commands**: a risky change shows what it does and how to undo it. A command is typed in a terminal for you; you press Enter.
- **Cards that stay current**: a plan or a job's status lives in a file and changes in place. Pin up to five above the message box.
- **Data from files**: charts and tables read a CSV or JSON file directly. Every table sorts, searches and saves as CSV.
- **Review**: comment on a document line by line, or on one bar, cell or step.
- **Plans, reports and code**: roadmaps, boards, test runs, findings, diffs, logs, and the thread's commits and pull request.
- **Looks**: seven presets, or your own accent, colours and font in the settings.
- **A Playground**, off until you turn it on: every card drawn live, to try and change.

Every finished block can be opened wide, copied as text or an image, or saved as a web page. Every component is in the [component list](https://github.com/ahsan7162/bb-plugin-openui/blob/main/docs/components.md).

## Requirements and costs

- BB 0.49 or later (uses the experimental code-fence renderer slot).
- About 3,000 tokens of instructions in each session a person reads. Worker threads get none.
- No API key. OpenUI Gateway's error correction is not used: a block that can't be drawn shows as code.
- Web lookups, on by default: Map uses Photon and OpenStreetMap, and Map and ImageSearch query Wikipedia and Wikimedia Commons. They see your IP address and the request. A setting turns them off.
- Blocks load the image URLs the agent writes, and source cards load site icons from Google's favicon service. These see your IP address and the domains shown.
- What you type in a block is kept in this browser for the last 300 blocks, and pinned cards in bb until their thread is deleted. `bb openui read` lets the agent see what is filled in on screen; you see a note when it does.
- Don't type secrets into a block: the answer goes into your message, where bb and the agent see it. Blocks with a password field are not kept and carry a warning.
- An Alert is sent by bb's push-notifications plugin, to open bb windows and to phones you registered, through its relay.
- With genui on too, agents learn two UI languages. Turn one off, or name genui in the step-back setting.
