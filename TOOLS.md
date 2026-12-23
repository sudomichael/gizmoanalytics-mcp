# Tools

All 40 tools of the Gizmo Analytics MCP server, as the live server lists them.

To read the current list yourself:

```sh
curl -X POST https://gizmoanalytics.io/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## Read only (29)

### `summarize_all_sites`

Workspace-wide status rollup: fleet totals with % change vs prior period, per-site status, prioritized needs-attention list, top movers, AI-traffic leaders. Best first call for broad 'how is everything doing' questions.

### `rank_sites_by_growth`

Ranks sites by signed % visitor change vs the prior period. Sites under 20 visitors in either period are excluded as noise (count in excluded_low_volume).

### `identify_dead_sites`

Finds abandoned sites: 'never_installed' (tracker likely never added) or 'went_silent' (had traffic, quiet for N+ days). Sorted never_installed first, then longest-silent.

### `detect_anomalies`

Flags days with unusual traffic per site via z-score over the range. Sites under 20 total visitors are skipped as low-signal. Omit site_id to scan the whole fleet.

### `explain_traffic_change`

Explains why traffic on a site changed: overview deltas, top page and referrer gainers/losers vs prior period, anomaly-day callouts, and the daily series to pinpoint the break.

### `get_realtime`

Live activity over the last 5 minutes: active visitors, pageviews, custom events, latest observed pages and recent actions. Excludes bots. Presence includes reading heartbeats; the feed excludes them. Entry/exit page session filters are unsupported.

### `get_conversion_report`

Audit conversion measurement for a site: goal rates with visitor denominators, funnel completion rates, transitions ranked by lost sessions, and warnings for missing tracking, path-based proxies and small samples. Supports custom dates and stacked activity filters (not entry/exit session filters). Does not infer causes from drop-off counts.

### `list_sites`

Lists every site in the workspace with id, domain, createdAt, and ignored status. Use the returned site.id for other site-scoped tools.

### `get_install_snippet`

Re-fetches the framework-specific install snippet for an existing site — for a switched framework or a snippet never installed. Edit the target file to insert the snippet; don't just print it.

### `verify_install`

Fetches the site's homepage and checks for the tracker script. Returns installed:true, installed:false with a reason (usually not deployed yet), or an error when the fetch is blocked (bot protection) — an error doesn't necessarily mean tracking is broken. Report the result honestly.

### `get_badge_snippet`

Returns the "Powered by Gizmo" footer badge as a single anchor tag. Place inline in the existing footer next to the copyright line; don't wrap or restyle it.

### `get_event_tracking_snippet`

Returns the JS snippet for firing a custom event (e.g. window.gizmo("signup", {plan:"pro"})). Requires the tracker already installed. Edit the target file to insert the snippet at the right code path; don't just print it.

### `filter_sites_by_tag`

List sites carrying a tag. Identical to list_sites({tag}).

### `list_goals`

Lists every goal for a site with conversion count and rate over the date range. Requires create_goal first if none exist.

### `list_funnels`

Lists every funnel for a site with per-step reached counts and drop-off rate. Requires create_funnel first if none exist.

### `list_event_renames`

Lists every configured event rename for a site.

### `get_workspace_overview`

Aggregate metrics across all sites in the workspace: visitors, pageviews, sessions, bounce rate, top sites.

### `get_site_traffic`

Traffic metrics for a single site: overview, top pages, top referrers.

### `get_revenue`

Revenue attributed to traffic from the site's payment provider: totals (revenue, payments, customers, recurring share) plus a first-touch breakdown by one dimension. Amounts are integer cents; empty breakdown key = unattributed.

### `get_ad_performance`

Ad spend vs the sales it brought in, per campaign (or per ad), for sites with a connected Meta Ads account. Two ways of counting sales: 'strict' = paid after clicking the ad; 'ad_touched' = any visit from an ad, including the customer's first visit. Amounts are integer cents; roas = revenue / spend. Not switched on for every account yet.

### `get_top_pages`

Top page paths by event count, optionally scoped to one site.

### `get_scroll_depth`

Page-level scroll engagement for one site: average furthest visible percentage and measured-pageview count. Snapshots of each pageview count once. Supports organic channel and page filters. No recordings or text capture; missing historical measurements are null.

### `get_top_referrers`

Top referrer hostnames by event count, optionally scoped to one site.

### `get_breakdown`

Top-N rows for one built-in dimension (page, referrer, country, region, city, browser, device, language, screen, channel, ai_source, hostname). For custom event properties use breakdown_by_property instead.

### `query_events`

Queries raw events. Defaults to the latest 100, max 1000 per call; paginate large analyses via date_range.

### `get_time_series`

Time-bucketed visitors/pageviews/events, one row per bucket. Bucket auto-resolves to hour for windows ≤48h, day otherwise.

### `breakdown_by_property`

Top values for a custom event property (instrumented via get_event_tracking_snippet), with visitor counts. For built-in dimensions use get_breakdown instead.

### `list_metrics`

List custom metrics pushed to this workspace (server health, queue depth, business numbers) with each series' tags and latest value. Start here, then call query_metrics for history.

### `query_metrics`

History and latest value of one custom metric, one line per tag set. Use for questions like 'how much disk is left?' (read latest) or 'how did queue depth trend this week?' (read points). Points are bucketed averages with min/max/last.

## Can change things (11)

### `setup_analytics_for_site`

One-call install workflow: creates the site and returns the install snippet, the exact file to paste it into (paste_target.file), and next steps. Preferred for any install/add-analytics request. Edit the paste-target file to insert the snippet; don't just print it.

### `create_site`

Registers a domain and returns the install snippet, a privacy_policy reminder, and an optional badge. For a full install workflow prefer setup_analytics_for_site; use this when only the site row is needed. Edit the target file to insert the snippet; don't just print it.

### `add_site_tags`

Attaches one or more free-form tags to a site, creating new tags as needed. Pair with filter_sites_by_tag to drill into a group.

### `create_goal`

Creates a conversion goal for a site (path-prefix or named custom event). Shows on the site dashboard with conversion count + rate.

### `delete_goal`

Removes a conversion goal and its historical data. Destructive — confirm first.

### `create_funnel`

Creates an ordered multi-step funnel for a site. A session reaches step N if it matched steps 0..N in the same session (30-min idle gap).

### `delete_funnel`

Removes a funnel by id. Destructive — confirm first.

### `rename_event`

Renames an event on a site: backfills every past event to the new name, updates any goal/funnel that targets the old name, and — going forward — rewrites the old name to the new one at ingest, so client bundles still sending the old name keep working. Single-hop only (can't chain renames).

### `connect_payment_provider`

Step 1 of revenue-attribution setup: creates or fetches a site's payment integration and returns the webhook URL and events to enable. Idempotent. Follow with set_payment_webhook_secret to activate.

### `set_payment_api_key`

Zero-code Stripe revenue setup: saves a read-only restricted API key for an integration from connect_payment_provider, imports the last 90 days of payments, then re-syncs daily.

### `set_payment_webhook_secret`

Step 2 of revenue-attribution setup: saves the webhook signing secret for an integration from connect_payment_provider, activating revenue ingestion.
