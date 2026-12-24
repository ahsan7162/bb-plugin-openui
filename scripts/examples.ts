// The example replies openui_examples returns, in place of OpenUI's stock ones: each leads with the point, draws one
// main visual and marks what matters. scripts/generate.ts parses every one and fails the build if one stops parsing.
export const DESIGNED_EXAMPLES: string[] = [
  `Example 1 — A data answer: the finding first, one chart, the point marked:

root = Stack([lead, why, chart])
lead = TextContent("Signups fell 38% on Saturday", "large-heavy")
why = TextContent("The sign-up form returned errors from 09:10 to 15:40 (sample data).")
chart = Focus(BarChart(days, [Series("Signups", [512, 498, 530, 541, 509, 318, 470])]), {highlight: "Sat", target: 500, targetLabel: "Daily goal", notes: [{at: "Sat", text: "Form errors"}], ask: "What happened on {label}?"})
days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]`,
  `Example 2 — Status at a glance: KPI tiles, then the trend:

root = Stack([title, tiles, trend])
title = TextContent("Week 12 (sample data)", "large-heavy")
tiles = Grid([SparkCard("Revenue", "$48.2K", [39, 41, 40, 44, 46, 48.2], "+12%", "up", "vs last week"), SparkCard("p95 latency", "212 ms", [180, 176, 190, 185, 201, 212], "+18 ms", "down", "vs last week"), SparkCard("Churn", "2.1%", [2.6, 2.5, 2.4, 2.3, 2.2, 2.1], "-0.5 pts", "down", "vs last month")], 3)
trend = Focus(LineChart(weeks, [Series("Revenue ($K)", [39, 41, 40, 44, 46, 48.2])]), {target: 45, targetLabel: "Quarter goal", goodWhen: "up"})
weeks = ["W7", "W8", "W9", "W10", "W11", "W12"]`,
  `Example 3 — A choice: two options head to head, then the recommendation:

root = Stack([title, versus, pick])
title = TextContent("Postgres or DynamoDB for the orders service?", "large-heavy")
versus = Versus("Postgres", "DynamoDB", [{label: "p99 read", a: 9, b: 6, better: "down", unit: "ms"}, {label: "Monthly cost", a: 420, b: 610, better: "down", unit: "USD"}, {label: "Ad-hoc queries (1-5)", a: 5, b: 2}, {label: "Team experience (1-5)", a: 4, b: 2}])
pick = Callout("success", "Recommendation: Postgres", "Cheaper at our volume and the team runs it today; revisit past 20K writes a second.")`,
  `Example 4 — A calculator: inputs bound to $variables, outputs written as expressions:

root = Stack([calc])
$seats = 25
$price = 12
calc = WhatIf("Team plan cost", [Stepper("seats", $seats, 1, 500, 1, "Seats"), Stepper("price", $price, 5, 50, 1, "Price per seat, USD")], [{label: "Monthly", value: $seats * $price, prefix: "$", better: "down"}, {label: "Yearly, 15% off", value: @Round($seats * $price * 12 * 0.85, 0), prefix: "$", better: "down"}])`,
  `Example 5 — A plan with a mood: a Look, a one-line status, the journey:

root = Stack([look, status, path])
look = Look("aurora")
status = TextContent("Mobile app: 2 of 5 milestones done, private beta under way", "large-heavy")
path = Milestones([{title: "Kickoff", date: "Jan 11"}, {title: "Design sign-off", date: "Feb 5"}, {title: "Private beta", date: "Mar 1", note: "200 testers"}, {title: "Public beta", date: "Apr 12"}, {title: "Launch", date: "May 3"}], 2)`,
];
