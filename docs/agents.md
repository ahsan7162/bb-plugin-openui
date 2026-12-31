# What agents know and can read

With the plugin on, agents are told about cards: about 3,000 tokens of instructions in each session a person reads. Worker threads get none. They look up how the other components are written when they need one, with the `openui_components` tool.

| Tool or command | What it does |
| --- | --- |
| `openui_components`, `openui_examples` | How components are written, and whole examples |
| `check_openui` | Checks a card before it is sent |
| `ask_openui` | Asks you with a form above the message box, and waits |
| `bb openui check <file>` | Says what is wrong with a card kept in a file: its grammar, empty or uneven charts, and files that aren't there |
| `bb openui components <name>` | Prints how a component is written, and takes words such as "word cloud" too |
| `bb openui pin <file>` | Pins a card kept in a file above the message box |
| `bb openui read` | Reads what you have filled in on screen |
| `bb openui recipe <name>` | Gives the layout of a card you saved as a recipe |

## What the agent can read

`bb openui read` tells the agent what you have filled in, picked and answered on the cards on screen, sent or not. It asks the open bb windows when it runs and stores nothing; you see a note each time, and a card with a password field is left out. It can't fill anything in.

## Secrets

Answers go to the agent, so don't type a key or password into a card. `ask_openui` refuses a password field, `check_openui` reports it, and a card that still shows one carries a warning. For secrets there is `bb secret request`, bb's own form that writes the value to a file the agent does not read.

## Offer a card from your plugin

Register an RPC method named `openui.feed.v1`, discoverable, with input `{ threadId, name }` and output `{ program }`: a whole openui-lang program. `Feed("your-plugin-id", "name")` draws it and asks again every 10 seconds while it is on screen. The method must change nothing; it is the only one a card can call.
