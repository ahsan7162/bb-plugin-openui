# Data and files

## Data from a file

Any chart, table or figure can read its values from a CSV, TSV, JSON or JSON Lines file in the thread's workspace, its storage or `/tmp`, so the agent does not retype numbers:

```
root = Stack([total, chart])
sales = Query("file", {path: "$BB_THREAD_STORAGE/sales.csv"})
total = TextContent("$" + @Sum(sales.rows.revenue), "large-heavy")
chart = LineChart(sales.rows.month, [Series("Revenue", sales.rows.revenue)])
```

Under the card a line names the file, which opens in bb, and with `from: "..."` the command or SQL that made it. A file that can't be read is said on the card. One over 10,000 rows is refused, never cut, so a total is never half a total. The agent's block check reads the file too and lists its columns when a name is wrong.

<img width="3200" height="2000" alt="A bar chart and a sortable table read from sales.csv" src="../screenshots/files.png" />

## Tables

Every table sorts by a click on a header (a second click turns the order round, a third brings back the original one), copies to a spreadsheet and saves as CSV. A table over 10 rows has a search box. Figures sort by what they are worth, so `$900` comes before `$1.2K`.

A forecast can show its doubt: `Focus` on a line chart shades between a low and a high value. A chart that has no value for a point says so, since it draws it as 0.

## Files open as cards

Click a CSV and it is a table you can sort and search, 50 rows to a page; a JUnit XML report, an `lcov.info` or an `.openui` file opens as the card a reply shows for it. Any other file, and a CSV that can't be read as rows, opens in bb's own preview. To always have bb's preview, choose it in **Settings → Files**.

## Cards kept in a file

**LiveFile** draws a card whose program is in a file: the agent edits the file and the same card changes in place, keeping what you typed. It suits a status, a plan, or a card kept in git.
An agent can pin one above the message box with `bb openui pin <file>`, and **Alert** in a pinned one tells you when a number passes a limit.

<img width="3200" height="2000" alt="A status card for a long job with four steps and an alert" src="../screenshots/live-cards.png" />
