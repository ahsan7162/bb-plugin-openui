# OpenUI Live Replies

Agents in [bb](https://getbb.app) answer with cards, charts, tables and forms you can click, right in the chat.

<img width="3200" height="2000" alt="Three figures with their trends over a bar chart with Friday highlighted" src="screenshots/hero.png" />

## Get started

```sh
bb plugin install git:github.com/ahsan7162/bb-plugin-openui@main
```

1. You need bb 0.49 or later. No API key is needed.
2. Ask an agent something that is easier to see than to read, such as "compare these three libraries" or "show me this week's builds".
3. Click the card. Your answer goes into the message box, and you send it.

It is also in the [bb marketplace](https://getbb.app/marketplace/openui). [Other ways to install](#install-from-this-repo)

## What you get

- **Numbers you can see:** charts, gauges, funnels, heatmaps and diagrams, with the point that matters marked. [Components](docs/components.md)
- **Answers with a click:** forms, choices, plans and approvals. Answer several cards, then send once. [Using cards](docs/using-cards.md)
- **Reports for code:** test runs, CI, coverage, diffs and logs, with the file and line of every failure. [Reports](docs/components.md#reports)
- **Your files as data:** charts and tables read a CSV or JSON file, and every table sorts, searches and saves as CSV. [Data and files](docs/data-and-files.md)
- **Cards that stay current:** pin a job's status above the message box, and it changes in place. [Pin a card](docs/using-cards.md#pin-a-card)
- **Comments on the exact spot:** a bar, a cell, a plan step or a line of a document. [Comment on a part](docs/using-cards.md#comment-on-a-part)
- **Your style:** seven looks, or your own accent, chart colours and font. [Settings](docs/using-cards.md#settings)

| | |
| --- | --- |
| [<img alt="A test run with its failure open, over a CI run" src="docs/screenshots/reports.webp" />](docs/components.md#reports) | [<img alt="A flowchart and a sequence diagram" src="docs/screenshots/diagrams.webp" />](docs/components.md#numbers-and-charts) |
| [<img alt="Three options ranked by weights you can change" src="docs/screenshots/decision.webp" />](docs/components.md#time-and-planning) | [<img alt="A roadmap with a line for today, over a board" src="docs/screenshots/planning.webp" />](docs/components.md#time-and-planning) |
| [<img alt="An approval with the values before and after" src="screenshots/approvals.png" />](docs/using-cards.md#answer) | [<img alt="Two cards with a look of their own" src="docs/screenshots/looks.webp" />](docs/components.md#looks) |

## Guides

| Guide | What it covers |
| --- | --- |
| [Components](docs/components.md) | Every card the plugin adds, by group, with pictures |
| [Using cards](docs/using-cards.md) | Answering, commenting, pinning, copying and saving, the Playground, recipes and the settings |
| [Data and files](docs/data-and-files.md) | Charts and tables from a CSV or JSON file, files that open as cards, and cards kept in a file |
| [What agents know and can read](docs/agents.md) | The tools agents get, what they can read, secrets, and cards from your own plugin |

## Good to know

- Don't type a password or key into a card: your answer goes to the agent. [Secrets](docs/agents.md#secrets)
- Maps and photos are looked up online, on by default. A setting turns that off.
- What it costs in tokens, what it stores and which services it reaches is in the [overview](PLUGIN_OVERVIEW.md#requirements-and-costs).

## Install from this repo

This repo is also a marketplace:

```sh
bb marketplace add git:github.com/ahsan7162/bb-plugin-openui@main
bb plugin install openui@ahsan7162
```

## Development

```sh
npm install
npm test
bb plugin install .
```

More in [Development](docs/development.md).

## License

MIT. See [LICENSE](LICENSE).
