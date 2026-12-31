# OBI-1™ public content migration — 2026-12-31

Source: https://obi1.quantumohi.com/ (public WordPress REST and indexed public navigation).
Target: canonical ACC repository, main baseline 346ac8d8e96d9f6c66b85ea229a121eaca260086.

The content at /obi1 is a **read-only historical reference**, not a separate execution engine or a new authority layer. The six-section reference hub (Platform, Solutions, Developers, Security, Company, Get Started) offers 36 curated overview/detail routes. /obi1/archive additionally contains individually navigable original source records by WordPress ID, preserving both published page versions where applicable.

## Reconciled source inventory

| Source type | Public REST advertised | Returned and retained | Treatment |
|---|---:|---:|---|
| Published posts | 163 | 163 | Complete returned title, dates, source ID, category/tag IDs, media IDs and decoded paragraph/list text. |
| Published pages | 141 | 141 | 113 placeholder templates, 9 substantive public content records, 7 empty legal/GitHub/status records, 12 intentionally inert legacy account/store/theme shells (title/date/source only). |
| Categories | 24 | 24 | ID, name, slug, parent, count and source. |
| Attachments | 235 | 219 | Metadata only, 16 not returned by public pagination; no guessed media. |

The source reports 100+63 posts, 100+41 pages, 24 categories, and 100+84+35 publicly returned attachment records. Each originally published article is accessible under /obi1/archive/post/:id, public pages under /obi1/archive/page/:id, and attachment records under /obi1/archive/media/:id. All records are local data and text, not live requests. The original page URL remains preserved as a source citation; historical action URLs are plain references only.

The `scripts/obi1-public-snapshot.py` conversion extracts plain visible text from public rendered HTML (strips script/style/form/iframe/shortcode content; no raw rendering). Exact original article text is retained in paragraphs with list markers; no new claim of implementation, service availability, certification, or approval is inferred from the dated source. Image shortcode IDs are retained where identifiable; original link/image references are preserved without automatic remote loading. The native local canvas hero is a bounded React port of the recovered historical canvas source (seeded particles, grid and links, reduced motion, device-aware pixel ratio and cleanup), not live telemetry. The original self-contained HTML/CSS/JS is retained for reference as **inert source documentation** at docs/obi1-legacy-hero-source.txt (not served or used as code). The local logo and hero backdrop are optimized derivative WebP images from public source attachment IDs 1349 and 2185. Original PNG files were retrieved/validated independently at 2,448,689 and 1,871,867 bytes; original full-resolution bytes are not shipped in this PR.

## Safe retention and release gates

- This is a published text/metadata migration, not a complete WordPress clone or backup. The 16 attachments not returned by public API and all unshipped media bytes (including videos or documents) require authoritative site backup/export. Original private drafts, revision history, account records, comments, submissions, plugins, database and theme settings are outside scope and have not been transferred.
- OBI-1's seven legacy legal/GitHub/status destinations have no actual published body in the API. Generic template pages contain headings and instructions to provide future evidence, not verified specifications. Consultation/contact/service links and commerce/account flows were not activated. No new ACC legal terms or commercial features are asserted.
- Original URLs, assets and traffic must be retained until the owner has independently downloaded and verified the full original site/media/database backup, checked live target parity and approved any redirects/decommissioning. Do not delete legacy site based on this PR.
- Existing /api/v1 authentication, ACC operational console, credentials, runtime, database, deployment config, OMOS reasoning, OCP policy and OEG execution boundaries remain untouched. Production ACC availability remains a distinct recovery task. Merge and deployment are separate founder decisions after independent review.
