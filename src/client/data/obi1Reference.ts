// Source reconciliation: public legacy indexed crawl, 2026-12-31. No live API or legal claims.
export type SourceState = 'Indexed reference' | 'Source template' | 'Source incomplete' | 'Source roadmap' | 'Archive reference';
export interface OBI1Entry { slug:string; title:string; group:string; sources:string[]; state:SourceState; summary:string; points:string[]; related:string[] }
export const hubSections = ["Platform","Solutions","Developers","Security","Company","Get Started"];
export const entries: OBI1Entry[] = [
  {
    "slug": "platform",
    "title": "Platform",
    "group": "Platform",
    "sources": [
      "https://obi1.quantumohi.com/platform/"
    ],
    "state": "Indexed reference",
    "summary": "OBI-1™ is a governed execution approach. The public interface describes capabilities and accepts intake; runtime services determine whether actions can proceed.",
    "points": [
      "Policy evaluation precedes dispatch.",
      "Stable identifiers and structured request records support controlled replay.",
      "Evidence and tenant boundaries are architectural requirements, not certification claims."
    ],
    "related": [
      "architecture",
      "ocp",
      "oeg",
      "identity-security",
      "verification-layer",
      "changelog"
    ]
  },
  {
    "slug": "solutions",
    "title": "Solutions",
    "group": "Solutions",
    "sources": [
      "https://obi1.quantumohi.com/solutions/"
    ],
    "state": "Indexed reference",
    "summary": "The platform is positioned toward enterprises operating under demanding review, including regulated, financial, and multi-tenant settings.",
    "points": [
      "Proposed uses include risk-controlled automation, traceable capital workflows and audit evidence.",
      "Institutional suitability depends on the actual deployed controls, independent review and customer-specific requirements."
    ],
    "related": [
      "services",
      "architecture",
      "security",
      "contact"
    ]
  },
  {
    "slug": "developers",
    "title": "Developers",
    "group": "Developers",
    "sources": [
      "https://obi1.quantumohi.com/developers/"
    ],
    "state": "Indexed reference",
    "summary": "Developer navigation centralizes integration references and system specifications. Legacy reference pages do not themselves enable live API access.",
    "points": [
      "Review scope, contract versions, idempotency and evidence requirements before building an integration.",
      "Use ACC’s separately governed authentication and execution surfaces; never treat public documentation as authorization."
    ],
    "related": [
      "api-contracts",
      "webhook-examples",
      "webhook-spec",
      "runtime-specification",
      "openapi-spec",
      "github",
      "status-page"
    ]
  },
  {
    "slug": "security",
    "title": "Security",
    "group": "Security",
    "sources": [
      "https://obi1.quantumohi.com/security/"
    ],
    "state": "Indexed reference",
    "summary": "Security documentation identifies authorization, controlled access and evidence retention as central concerns.",
    "points": [
      "Tenant-scoped access and role-based authorization are design requirements.",
      "Production deployment, encryption, retention and compliance must be established through current release evidence."
    ],
    "related": [
      "identity-security",
      "verification-layer",
      "privacy-policy",
      "terms-of-use",
      "data-processing-addendum",
      "responsible-disclosure",
      "compliance-overview"
    ]
  },
  {
    "slug": "company",
    "title": "Company",
    "group": "Company",
    "sources": [
      "https://obi1.quantumohi.com/company/",
      "https://obi1.quantumohi.com/obi-1-navigation-architecture-v1-0/"
    ],
    "state": "Indexed reference",
    "summary": "ONEGODIAN, LLC is the development entity behind OBI-1™. Founder One Gregory Onegodian™ sets the architecture direction; the documented approach distinguishes presentation, governance and execution.",
    "points": [
      "The original navigation plan describes founder vision, doctrine, roadmap, engineering and contributor topics."
    ],
    "related": [
      "publications",
      "navigation-architecture",
      "category-structure",
      "publishing-calendar",
      "contact"
    ]
  },
  {
    "slug": "get-started",
    "title": "Get Started",
    "group": "Get Started",
    "sources": [
      "https://obi1.quantumohi.com/get-started/"
    ],
    "state": "Indexed reference",
    "summary": "The original experience invites prospective institutional users to review architecture and arrange a scoped consultation.",
    "points": [
      "This reference area does not automatically create an account, initiate a deployment, grant privileges or transmit inquiry details."
    ],
    "related": [
      "consultation",
      "contact",
      "services",
      "hero-animation"
    ]
  },
  {
    "slug": "hero-animation",
    "title": "OBI-1™ hero concept",
    "group": "Get Started",
    "sources": [
      "https://obi1.quantumohi.com/obi-1-hero-animation/"
    ],
    "state": "Indexed reference",
    "summary": "The public hero emphasizes governed action, repeatable execution records and auditability. The original canvas source was recovered from the public WordPress page and retained as inert documentation.",
    "points": [
      "The local architecture diagram illustrates design boundaries, not live system telemetry."
    ],
    "related": [
      "architecture",
      "get-started"
    ]
  },
  {
    "slug": "architecture",
    "title": "Architecture Overview",
    "group": "Platform",
    "sources": [
      "https://obi1.quantumohi.com/platform/architecture-overview/",
      "https://obi1.quantumohi.com/"
    ],
    "state": "Source template",
    "summary": "The original page is a starter template; its homepage presents a hybrid stack with a WordPress communication layer and Node-based runtime authority.",
    "points": [
      "ACC is the existing governed console. OCP owns policy decisions and OEG provides execution transport.",
      "No separate OBI runtime is created here; the reference view has no action handlers or operational API access."
    ],
    "related": [
      "ocp",
      "oeg",
      "runtime-specification"
    ]
  },
  {
    "slug": "ocp",
    "title": "OCP™ Control Plane",
    "group": "Platform",
    "sources": [
      "https://obi1.quantumohi.com/platform/ocp-control-plane/",
      "https://obi1.quantumohi.com/"
    ],
    "state": "Source template",
    "summary": "The public architecture assigns authorization checks to OCP. The dedicated legacy page is a template rather than a verified interface contract.",
    "points": [
      "Policy evaluation and approvals must be resolved before action.",
      "This explanatory page does not modify policy or authority."
    ],
    "related": [
      "architecture",
      "oeg",
      "security"
    ]
  },
  {
    "slug": "oeg",
    "title": "OEG™ Execution Gateway",
    "group": "Platform",
    "sources": [
      "https://obi1.quantumohi.com/platform/oeg-execution-gateway/",
      "https://obi1.quantumohi.com/"
    ],
    "state": "Source template",
    "summary": "The public architecture places governed transport behind the control plane. No direct model dispatch is implied by access to the reference hub.",
    "points": [
      "Compute adapters should remain replaceable without becoming a new authority source."
    ],
    "related": [
      "ocp",
      "runtime-specification"
    ]
  },
  {
    "slug": "identity-security",
    "title": "Identity & Security",
    "group": "Security",
    "sources": [
      "https://obi1.quantumohi.com/category/identity-security/",
      "https://obi1.quantumohi.com/",
      "https://obi1.quantumohi.com/obi-1-navigation-architecture-v1-0/"
    ],
    "state": "Source incomplete",
    "summary": "The legacy category is registered in the recovered 24-category taxonomy; its category-page body was inaccessible in the initial indexed crawl. The original identity-service template and related published articles are available in the source archive.",
    "points": [
      "The homepage calls for tenant boundaries and role-based access; the historical navigation plan proposes identity/token lifecycle topics. These are not validated here."
    ],
    "related": [
      "security"
    ]
  },
  {
    "slug": "verification-layer",
    "title": "Verification Layer",
    "group": "Platform",
    "sources": [
      "https://obi1.quantumohi.com/platform/verification-layer/",
      "https://obi1.quantumohi.com/"
    ],
    "state": "Source template",
    "summary": "The earlier indexed destination was inaccessible, but its published WordPress page was recovered through the public REST API as a generic template. The legacy site describes reviewable evidence as an architectural objective.",
    "points": [
      "Verification must remain distinct from execution and release authorization."
    ],
    "related": [
      "architecture",
      "security"
    ]
  },
  {
    "slug": "changelog",
    "title": "Changelog",
    "group": "Platform",
    "sources": [
      "https://obi1.quantumohi.com/platform/changelog/"
    ],
    "state": "Source template",
    "summary": "The original page is a template with no verified release sequence. Historical public notes and ACC release evidence remain distinct.",
    "points": [],
    "related": [
      "publications"
    ]
  },
  {
    "slug": "api-contracts",
    "title": "API Contracts",
    "group": "Developers",
    "sources": [
      "https://obi1.quantumohi.com/platform/api-contracts/"
    ],
    "state": "Source template",
    "summary": "The indexed legacy destination is a documentation template; no verified machine-readable contract or complete technical specification was available in the crawl.",
    "points": [
      "No request schema, endpoint, credentials, example payload or integration guarantee is invented."
    ],
    "related": [
      "developers"
    ]
  },
  {
    "slug": "webhook-examples",
    "title": "Webhook Examples",
    "group": "Developers",
    "sources": [
      "https://obi1.quantumohi.com/developers/webhook-examples/"
    ],
    "state": "Source template",
    "summary": "The indexed legacy destination is a documentation template; no verified machine-readable contract or complete technical specification was available in the crawl.",
    "points": [
      "No request schema, endpoint, credentials, example payload or integration guarantee is invented."
    ],
    "related": [
      "developers"
    ]
  },
  {
    "slug": "webhook-spec",
    "title": "Webhook Specification",
    "group": "Developers",
    "sources": [
      "https://obi1.quantumohi.com/developers/webhook-spec/"
    ],
    "state": "Source template",
    "summary": "The indexed legacy destination is a documentation template; no verified machine-readable contract or complete technical specification was available in the crawl.",
    "points": [
      "No request schema, endpoint, credentials, example payload or integration guarantee is invented."
    ],
    "related": [
      "developers"
    ]
  },
  {
    "slug": "runtime-specification",
    "title": "Runtime Specification",
    "group": "Developers",
    "sources": [
      "https://obi1.quantumohi.com/platform/runtime-specification/"
    ],
    "state": "Source template",
    "summary": "The indexed legacy destination is a documentation template; no verified machine-readable contract or complete technical specification was available in the crawl.",
    "points": [
      "No request schema, endpoint, credentials, example payload or integration guarantee is invented."
    ],
    "related": [
      "developers"
    ]
  },
  {
    "slug": "openapi-spec",
    "title": "OpenAPI Specification",
    "group": "Developers",
    "sources": [
      "https://obi1.quantumohi.com/platform/openapi-spec/"
    ],
    "state": "Source template",
    "summary": "The indexed legacy destination is a documentation template; no verified machine-readable contract or complete technical specification was available in the crawl.",
    "points": [
      "No request schema, endpoint, credentials, example payload or integration guarantee is invented."
    ],
    "related": [
      "developers"
    ]
  },
  {
    "slug": "github",
    "title": "GitHub",
    "group": "Developers",
    "sources": [
      "https://obi1.quantumohi.com/github/"
    ],
    "state": "Source incomplete",
    "summary": "The title is indexed, but substantive source content was not available in the migration snapshot.",
    "points": [
      "This reference does not assert service health or source release status."
    ],
    "related": [
      "developers"
    ]
  },
  {
    "slug": "status-page",
    "title": "Status Page",
    "group": "Developers",
    "sources": [
      "https://obi1.quantumohi.com/status-page/"
    ],
    "state": "Source incomplete",
    "summary": "The title is indexed, but substantive source content was not available in the migration snapshot.",
    "points": [
      "This reference does not assert service health or source release status."
    ],
    "related": [
      "developers"
    ]
  },
  {
    "slug": "privacy-policy",
    "title": "Privacy Policy",
    "group": "Security",
    "sources": [
      "https://obi1.quantumohi.com/privacy-policy-2/"
    ],
    "state": "Source incomplete",
    "summary": "The original destination is recorded for coverage, but no substantive policy or complete legal instrument was available in the retrieved content.",
    "points": [
      "This index is not a new ACC legal agreement or compliance certification. Approved current policy text and review are required before adoption."
    ],
    "related": [
      "security"
    ]
  },
  {
    "slug": "terms-of-use",
    "title": "Terms of Use",
    "group": "Security",
    "sources": [
      "https://obi1.quantumohi.com/terms-of-use/"
    ],
    "state": "Source incomplete",
    "summary": "The original destination is recorded for coverage, but no substantive policy or complete legal instrument was available in the retrieved content.",
    "points": [
      "This index is not a new ACC legal agreement or compliance certification. Approved current policy text and review are required before adoption."
    ],
    "related": [
      "security"
    ]
  },
  {
    "slug": "data-processing-addendum",
    "title": "Data Processing Addendum",
    "group": "Security",
    "sources": [
      "https://obi1.quantumohi.com/data-processing-addendum/"
    ],
    "state": "Source incomplete",
    "summary": "The original destination is recorded for coverage, but no substantive policy or complete legal instrument was available in the retrieved content.",
    "points": [
      "This index is not a new ACC legal agreement or compliance certification. Approved current policy text and review are required before adoption."
    ],
    "related": [
      "security"
    ]
  },
  {
    "slug": "responsible-disclosure",
    "title": "Responsible Disclosure",
    "group": "Security",
    "sources": [
      "https://obi1.quantumohi.com/responsible-disclosure/"
    ],
    "state": "Source incomplete",
    "summary": "The original destination is recorded for coverage, but no substantive policy or complete legal instrument was available in the retrieved content.",
    "points": [
      "This index is not a new ACC legal agreement or compliance certification. Approved current policy text and review are required before adoption."
    ],
    "related": [
      "security"
    ]
  },
  {
    "slug": "compliance-overview",
    "title": "Compliance Overview",
    "group": "Security",
    "sources": [
      "https://obi1.quantumohi.com/compliance-overview/"
    ],
    "state": "Source incomplete",
    "summary": "The original destination is recorded for coverage, but no substantive policy or complete legal instrument was available in the retrieved content.",
    "points": [
      "This index is not a new ACC legal agreement or compliance certification. Approved current policy text and review are required before adoption."
    ],
    "related": [
      "security"
    ]
  },
  {
    "slug": "consultation",
    "title": "Architecture Consultation",
    "group": "Get Started",
    "sources": [
      "https://obi1.quantumohi.com/consultation/"
    ],
    "state": "Source incomplete",
    "summary": "This link appeared on the original homepage, but the destination body was inaccessible in the source inspection.",
    "points": [
      "No legacy submissions, private data, contact form, booking, pricing or payment flow is migrated."
    ],
    "related": [
      "get-started",
      "solutions"
    ]
  },
  {
    "slug": "contact",
    "title": "Enterprise Inquiry",
    "group": "Get Started",
    "sources": [
      "https://obi1.quantumohi.com/contact/"
    ],
    "state": "Source incomplete",
    "summary": "This link appeared on the original homepage, but the destination body was inaccessible in the source inspection.",
    "points": [
      "No legacy submissions, private data, contact form, booking, pricing or payment flow is migrated."
    ],
    "related": [
      "get-started",
      "solutions"
    ]
  },
  {
    "slug": "services",
    "title": "OBI-1™ Services",
    "group": "Get Started",
    "sources": [
      "https://obi1.quantumohi.com/services/"
    ],
    "state": "Source incomplete",
    "summary": "This link appeared on the original homepage, but the destination body was inaccessible in the source inspection.",
    "points": [
      "No legacy submissions, private data, contact form, booking, pricing or payment flow is migrated."
    ],
    "related": [
      "get-started",
      "solutions"
    ]
  },
  {
    "slug": "publications",
    "title": "Publication archive",
    "group": "Company",
    "sources": [
      "https://obi1.quantumohi.com/2026/04/",
      "https://obi1.quantumohi.com/2026/03/",
      "https://obi1.quantumohi.com/2026/02/"
    ],
    "state": "Archive reference",
    "summary": "The legacy site includes monthly archives for February through April 2026. The archive records a recurring four-topic editorial programme, including product features, automation risk, comparative positioning, and founder architecture notes.",
    "points": [
      "All 163 published article records and 141 public page records are accessible through the Original source archive. Attachment bytes, private content and full WordPress backups remain separate."
    ],
    "related": [
      "navigation-architecture",
      "category-structure",
      "publishing-calendar",
      "design-note",
      "competitive-lens",
      "automation-risk",
      "feature-highlight"
    ]
  },
  {
    "slug": "navigation-architecture",
    "title": "Navigation Architecture v1.0",
    "group": "Company",
    "sources": [
      "https://obi1.quantumohi.com/obi-1-navigation-architecture-v1-0/"
    ],
    "state": "Source roadmap",
    "summary": "The February 28 plan proposes six primary sections and themed submenus. Platform covers core services, workflows, interfaces, evidence and documentation; Solutions covers enterprise and institutional use cases; Developers focuses on integration; Security addresses controls; Company describes leadership and roadmap; Get Started covers intake.",
    "points": [
      "The site design deliberately keeps execution endpoints and internal service hosts out of its public navigation.",
      "Proposals for identity flows, financial interfaces and compliance were architectural goals, not confirmed deployed features."
    ],
    "related": [
      "platform",
      "solutions",
      "developers",
      "security",
      "company",
      "get-started",
      "publications"
    ]
  },
  {
    "slug": "category-structure",
    "title": "Publication category structure",
    "group": "Company",
    "sources": [
      "https://obi1.quantumohi.com/%F0%9F%94%B7-primary-category-structure-top-level/"
    ],
    "state": "Source roadmap",
    "summary": "The February 28 editorial taxonomy defines four parent topics: product and platform, industry challenges, market positioning, and OBI-1 background. It proposes controlled subcategories and tags for implementation, governance, market context and founder vision.",
    "points": [
      "The organization discourages duplicate technical content and uncontrolled categories.",
      "Its scaling rules turn mature publication topics into maintained reference hubs."
    ],
    "related": [
      "publications",
      "publishing-calendar"
    ]
  },
  {
    "slug": "publishing-calendar",
    "title": "40-day publication programme",
    "group": "Company",
    "sources": [
      "https://obi1.quantumohi.com/40-day-structured-publishing-calendar-for-obi-1-quantumohi-com-ecosystem-aligned-with/"
    ],
    "state": "Source roadmap",
    "summary": "The February 28 publishing plan rotates four recurring editorial topics each day: product introduction, sector problems, architectural differentiation, and the founder’s vision.",
    "points": [
      "It is a historical editorial plan, not evidence of 160 independently verified runtime capabilities."
    ],
    "related": [
      "publications",
      "category-structure"
    ]
  },
  {
    "slug": "design-note",
    "title": "Authority as architectural discipline",
    "group": "Company",
    "sources": [
      "https://obi1.quantumohi.com/obi-1-design-note-day-40-authority-before-execution-as-a-build-discipline/"
    ],
    "state": "Archive reference",
    "summary": "The April 9 article argues for separating communication from execution authority to improve reviewability and reduce architectural drift.",
    "points": [],
    "related": [
      "publications",
      "architecture"
    ]
  },
  {
    "slug": "competitive-lens",
    "title": "Governance and deterministic execution",
    "group": "Company",
    "sources": [
      "https://obi1.quantumohi.com/how-obi-1-competes-day-40-governance-and-determinism-vs-output-only-systems/"
    ],
    "state": "Archive reference",
    "summary": "The April 9 competitive note frames policy order, explicit approval thresholds, stable records and replay protections as differentiators. It is a design argument, not a measured superiority claim.",
    "points": [],
    "related": [
      "publications",
      "solutions"
    ]
  },
  {
    "slug": "automation-risk",
    "title": "Execution outside authorized scope",
    "group": "Company",
    "sources": [
      "https://obi1.quantumohi.com/the-hidden-failure-mode-in-automation-day-40-when-authority-isnt-enforced/"
    ],
    "state": "Archive reference",
    "summary": "The April 9 risk note identifies misdirected actions, incorrect financial values, inappropriate retention and unintended workflows as preventable hazards. It advocates traceable decisions and rollback planning.",
    "points": [],
    "related": [
      "publications",
      "security"
    ]
  },
  {
    "slug": "feature-highlight",
    "title": "Reviewable governed execution",
    "group": "Company",
    "sources": [
      "https://obi1.quantumohi.com/obi-1-feature-highlight-day-40-governed-execution-that-institutions-can-audit/"
    ],
    "state": "Archive reference",
    "summary": "The April 9 product note links controlled dispatch to repeatable request records, explicit approvals, verifiable event history and interchangeable compute integrations.",
    "points": [],
    "related": [
      "publications",
      "platform"
    ]
  }
];
export function getEntry(route: string): OBI1Entry | undefined {
 const match=/^\/obi1\/([a-z0-9-]+)\/?$/.exec(route);
 return match ? entries.find(entry => entry.slug === match[1]) : undefined;
}
