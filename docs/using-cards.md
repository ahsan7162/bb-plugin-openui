# Using cards

What you can do with a card in a reply.

## Answer

Buttons and forms write your answer into the message box. Answer several cards, add a note, undo a wrong click, then send it all as one message.
Plan, Decision, Choice, Quiz, FollowUps, TimeZones, Checklist, TierList, Draft and Redline work this way too, and the card shows what is waiting in the box and what was sent.
On Focus, Insight, NetworkGraph and WordCloud, a click asks about what you clicked.

A button can also open a link, copy text, open a file in bb at a line, or open New thread with a prompt that you check and send. After a copy you see the start of what was copied.

<img width="3200" height="2000" alt="An approval with the values before and after, over a command to type in a terminal" src="../screenshots/approvals.png" />

## When the agent waits for you

When an agent can't go on without an answer, its `ask_openui` tool opens a card as a form above the message box, with Send and Skip. The agent waits and gets the answer as soon as the form is sent; the draft in the message box stays as it was.

Don't type a key or password into a card: [answers go to the agent](agents.md#secrets).

## Comment on a part

Press the comment button, then click a bar, a table cell, a plan step or any words, and say what should change, or just press Agree, Disagree or Tell me more. The arrow keys step through the parts, Enter picks one and Escape leaves. Each comment goes in your message box with the name of the part, so you can collect several before you send.

<img width="3200" height="2000" alt="A migration plan with a comment being written on line 6" src="../screenshots/review.png" />

## Pin a card

The pin button keeps a card in the row above the message box, up to five per thread. It is the same card: answers and what you type show in both places.

<img width="3200" height="2000" alt="A status card for a long job with four steps and an alert" src="../screenshots/live-cards.png" />

## Open it wide, copy it, save it

Every finished card has buttons on hover: **Pin**, **Comment on a part**, **Open wide** and **More**.

- **Open wide** shows it over the chat at up to 1400px. Escape closes it, and inputs keep their values.
- **Copy as text** gives Markdown to paste into a pull request or a document: charts become tables of their numbers, a table gives all its rows, a diagram its Mermaid source. A password is never copied.
- **Copy as image** puts a PNG on the clipboard, or saves it when the clipboard refuses.
- **Save as web page** saves one HTML file that opens anywhere: what the card shows now, with no script and nothing loaded from the internet. Print it from the browser for a PDF.
- **Show charts as tables** puts their numbers in the charts' place.
- **Save as recipe** keeps the card's layout: see [Recipes](#recipes).

A picture opens in bb's viewer: zoom, drag, and step to the other pictures of the card.

A card you watched stream in plays a short entrance once: bars grow, lines trace, figures count up. Cards from history show the final state, and so do all cards when your computer asks for reduced motion.

## Ask for a card

A longer reply that is plain text has the button **Show as a card**, and text you select in a reply has it too. It puts the request in your message box; you send it. The command **Cards: ask for a card** (command palette, and Settings can give it a shortcut) does the same for your next question, or for the last reply when the box is empty.

## The Playground

The Playground is a page in the sidebar with a wall of every card, drawn live. It is off at first: turn on **Show the Playground** in the plugin's settings and let bb's window load again. Search it ("map", "approve"), pick a kind, or press **Surprise me**. An opened card works as it does in a reply, and has controls for its settings, its look and its numbers, a phone, reply or wide width, **Watch it arrive** to see it stream in, and its code to edit. Buttons and forms there send nothing and nothing you do is kept. The map and picture examples look themselves up online, as they do in a reply.

<img width="3200" height="2000" alt="A wall of small live cards with a search box and tabs" src="../screenshots/playground.png" />

## Recipes

A card you want again next week: **Save as recipe** in its More menu keeps its layout. To have it made again, tell an agent to run `bb openui recipe <name>`. In the Playground it stands under **Saved by you**, where you can start a thread that asks for it with new values, or copy that request for a thread you have open. The command gives the agent the layout, and it is told to replace everything in it. A card kept in a file, or with a drawing saved in its thread, can't be saved this way.

## When something can't be drawn

A part of a card that can't be drawn is left out. The card then says so under it, as it does when the reply was cut off, and **Ask to fix** puts a request for the agent in your message, with what went wrong.

## Settings

In **Settings → Installed plugins**, under OpenUI Live Replies:

| Setting | What it does |
| --- | --- |
| How often agents use cards | Often, less often, or only when you ask |
| Animate cards | Off shows every card in its final state at once |
| Your accent colour, Your chart colours, The font of cards | Give every card your own style. A card whose agent gave it a look keeps that look |
| Show the Playground | Adds [the Playground](#the-playground) to the sidebar |
| Step back for these plugins | Names of other plugins that draw, such as `genui`. While one is on, agents are not told about cards. Those already in a thread still draw |
| Web lookups | Off stops Map and ImageSearch from fetching anything |
