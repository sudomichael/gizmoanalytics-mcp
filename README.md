# Gizmo Analytics MCP server

Ask Claude, Cursor or Codex about your website: traffic, funnels, revenue, and what changed. It can also add the
analytics to your site for you.

The server is hosted, so there is nothing to install or keep running:

```
https://gizmoanalytics.io/mcp
```

![Asking an assistant to add Gizmo to a Next.js app](https://gizmoanalytics.io/demo.gif)

## What can I ask?

| Question | Tool | What comes back |
|---|---|---|
| How much traffic did my site get this week? | `get_site_traffic` | Visitors, page views, sessions, bounce rate, top pages and referrers |
| How are all my websites doing? | `summarize_all_sites` | Every site in one answer, with changes and what needs attention |
| Why did traffic drop? | `explain_traffic_change` | Pages and referrers that lost or gained visitors, and the day it broke |
| Where does my signup funnel lose people? | `get_conversion_report` | Goal rates, completion per step, the biggest drop, gaps in your tracking |
| Which channel brings in revenue? | `get_revenue` | Payments, customers and recurring share, by channel, campaign, landing page or country |
| How many visitors come from ChatGPT? | `get_breakdown` | Visitors by AI assistant, country, device, browser or channel |
| Who is on my site right now? | `get_realtime` | Active visitors, their pages and actions in the last five minutes |
| Add analytics to this app | `setup_analytics_for_site` | The site, the snippet and the file to paste it into; `verify_install` checks it |

All 40 tools are listed in
[TOOLS.md](https://github.com/sudomichael/gizmoanalytics-mcp/blob/main/TOOLS.md).

## Connect

**Claude Code**

```sh
claude mcp add --transport http gizmo https://gizmoanalytics.io/mcp
```

**Codex**

```sh
codex mcp add gizmo --url https://gizmoanalytics.io/mcp
```

**Cursor**, in `~/.cursor/mcp.json`

```json
{
  "mcpServers": {
    "gizmo": { "url": "https://gizmoanalytics.io/mcp" }
  }
}
```

**Claude, and other apps with an MCP or connector setting:** add a server with the same URL.

Then sign in through the browser (a free account is enough) and approve. In Claude Code, type `/mcp` and choose `gizmo`
to start. In Codex, run `codex mcp login gizmo` if the browser does not open by itself.

If your app cannot sign in through the browser, create an admin key at
[gizmoanalytics.io/dashboard/keys](https://gizmoanalytics.io/dashboard/keys) and send it as a header:
`Authorization: Bearer <your key>`.

## What do I need first?

- **For traffic:** the Gizmo script on your site. It is one line, and your assistant can add it. Numbers start the day
  it is installed. The server reads the visits Gizmo counts, not your Google Analytics history.
- **For funnels:** the steps. Say "set up a funnel from /pricing to signup" and `create_funnel` does it.
- **For revenue:** connect Stripe, Lemon Squeezy, Polar or RevenueCat. To see which source a sale came from, your web
  checkout has to pass Gizmo's session token along. RevenueCat purchases count in the total, without a source.

## Can it change things?

Yes, if you allow it. 29 tools only read. 11 can write: they add sites and tags, create or delete goals and funnels,
rename events, and connect payments. The approval screen shows whether your app asks to read or also to make changes,
and an app approved for reading cannot use the other 11. You can disconnect an app at any time under
[connected apps](https://gizmoanalytics.io/dashboard/connect/oauth). A connection sees one workspace and nothing else.

## What does it cost?

Every plan has the same tools and unlimited websites. One tool, `get_ad_performance`, is not switched on for every
account yet.

| Plan | Price a month | Page views and events a month | Report calls a day |
|---|---|---|---|
| Free | $0, no card | 10,000 | 50 |
| Starter | $9 | 50,000 | 200 |
| Growth | $19 | 250,000 | 1,000 |
| Scale | $39 | 1,000,000 | 3,000 |

One question can use more than one report call. Setup tools have a separate, much higher limit.

## When is another server the better choice?

- **Your history is in Google Analytics:** use Google's
  [google-analytics-mcp](https://github.com/googleanalytics/google-analytics-mcp).
- **The data has to stay on your own server:** choose a tool you can host yourself, such as Umami or Matomo. Gizmo is
  hosted only.

## Privacy

The tracking script sets no cookies and stores nothing in the visitor's browser by default. Details:
[privacy policy](https://gizmoanalytics.io/en/privacy).

## Links

- [How it works, with a comparison to Google's server](https://gizmoanalytics.io/en/mcp-analytics)
- [Pricing](https://gizmoanalytics.io/en/pricing)
- In the official MCP Registry as `io.github.sudomichael/gizmoanalytics`
- Building your own server? Here is a
  [checklist for submitting an MCP server to directories](https://mcpserverlist.io/guides/submit-mcp-server-to-directories?utm_source=gizmoanalytics-mcp&utm_medium=readme).

## License

MIT
