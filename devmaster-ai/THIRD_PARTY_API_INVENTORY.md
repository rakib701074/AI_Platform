# Third-party API inventory

| Integration | Where | Provider | Purpose | Permissions / data shared | Pricing / quota | Fallback |
|---|---|---|---|---|---|---|
| **JavaScript course** | `src/features/js/` | none | n/a | **No external API is used.** The sandbox blocks all network; `fetch` inside it is a local mock. | free | n/a |
| Technology Radar | `src/features/radar/` | GitHub REST, npm Downloads, Hacker News Algolia, DEV Community | live technology signals | Browser calls public endpoints directly; no keys; sends only the technology names/repos from the curated watchlist; no personal data | free; GitHub unauthenticated limit 60 requests/hour (tracked, 5 reserved), search 10/min | cached copy marked STALE, never invented data |

Rules followed: no API keys in front-end code; timeouts and bounded refresh (minimum 5 minutes); no paid API or sensitive data sharing added without approval. Any new integration must be added to this table **before** it is merged. Webhook signature verification applies to the planned backend, not to this front-end.
