# MGX.dev (MetaGPT X) Deep Analysis: Features, Pricing, UX, Strengths/Weaknesses, Target Market, Technical Capabilities, Updates, Reviews, and Competitive Positioning

## Executive Summary

MGX.dev (MetaGPT X) is a no-code, multi-agent AI app builder designed to compress the journey from idea to working application. It simulates a software team—Product Manager, Architect, Engineer—inside a conversational interface, pairs that with visual composition and template-driven scaffolds, and aims to deliver usable prototypes and production-leaning builds with unusual speed. For non-developers and time-constrained builders, MGX’s promise is clear: describe the goal, get a plan, see live previews, and deploy with minimal ceremony.[^1]

Across recent updates, MGX has emphasized three things. First, velocity: faster previews, instant answers for simple queries, and streamlined flows from prompt to app. Second, breadth: a 2025 refresh introduced a new deep-research agent (Iris), semantic actions, “Race Mode” for accuracy, and expanded model options (e.g., GPT-5, Gemini 2.5 Pro, Qwen3, DeepSeek 3.1). Third, polish and governance: multi-language UI support, public sharing defaults, credit awareness, account security updates, billing clarity for annual upgrades, and an Explorer/Affiliate program to seed adoption and community growth.[^6]

Pricing remains credit-based with free, Pro, and Max tiers. Free supports exploration (7.5 daily credits, up to 25 per month), while Pro and Max add private projects, downloads, badge removal, editing, rollovers, and Max adds “Race Mode” and 2× compute. Flexible credit bundles allow buyers to right-size usage, and an annual plan offers up to 21% discounts on the first credit tier.[^5][^6]

User feedback is net-positive on velocity and scaffolding quality, but it flags reliability gaps (context retention, occasional buggy behavior), integration depth, and credit burn risk in trial usage. On Product Hunt, MGX holds ~4.4/5 across 24 reviews; commentary highlights a fast idea-to-prototype flow and a clean UI, tempered by reports of instability and generic suggestions in edge cases.[^9][^10][^11]

In competitive context, MGX offers a middle path: more structure and faster scaffolding than general agent frameworks (e.g., LangChain or AutoGen), without the tight IDE integration and local control of developer-first tools like Cursor. The structured multi-agent approach aligned with Standard Operating Procedures (SOPs) is MGX’s signature differentiator.[^11][^12][^19]

Recommended fit: MVPs, internal tools, data dashboards, chatbots, and content pipelines where speed trumps absolute control. Caution is warranted for mission-critical workloads with strict compliance and reliability requirements; treat MGX outputs as a strong junior dev’s work and add human review, tests, and observability before production hardening.[^10][^11]

## Platform Overview and Value Proposition

MGX positions itself as an AI dev team in a browser. The platform lets users describe an app or workflow, and then coordinates AI agents to plan, scaffold, generate, test, and iterate—similar to how a human team would, but with a tighter loop and fewer coordination costs. The focus is democratization: non-developers can orchestrate apps through natural language and visual composition, while developers can accelerate scaffolding and spend more time on architecture and edge cases.[^1][^2][^15]

MGX’s value proposition rests on speed, reduced complexity, and breadth of outcomes. Users report moving from a basic brief to a functional prototype in minutes, which is especially compelling for startup founders, product managers, and builders validating ideas. The multi-agent simulation makes the process legible—who is doing what, and why—building trust in the output while keeping iteration conversational.[^11]

### Platform Snapshot

MGX spans web apps, dashboards, chatbots, data tools, presentation workflows, online coding, legacy modernization, and rapid prototyping. It supports custom domains and advertises multi-platform deployment across web, iOS, and Android, including seamless App Store and Google Play submission flows. The platform also references integrations and a secure sandbox for testing and safer iteration.[^1][^2]

To ground these claims in primary sources, Table 1 summarizes headline capabilities and provenance.

Table 1. Capability map (primary sources)

| Capability | Summary | Evidence |
|---|---|---|
| Multi-agent AI dev team | Simulated PM/Architect/Engineer roles coordinate to plan, code, test, and iterate | [^1][^11][^15] |
| No-code + natural language | Describe app goals and receive working scaffolds without coding | [^1][^2][^11] |
| Visual design and live preview | Drag-and-drop design system with real-time previews | [^1] |
| Templates and reusability | Remix App World templates; watch replay of builds | [^6] |
| Online code editor | In-browser environment for write/run/test with zero setup | [^2] |
| Custom domains | Publish settings integrate domains for web apps | [^6] |
| Multi-platform deployment | Web plus iOS/Android with “seamless” store submission (claim) | [^1] |
| Integrations | Supabase Connect; general API integrations | [^6][^7] |
| Security & governance | Secure sandbox; stronger password rules; clearer billing/security logic | [^1][^6] |
| Global network | Global deployment network for performance/access (claim) | [^1] |

The key insight is MGX’s combination of structure and accessibility: it preserves team-like workflows while reducing setup and boilerplate. The risk is conflating convenience with completeness—production readiness still hinges on the last-mile tasks MGX accelerates but does not eliminate.

### Narrative Arc: From Idea to Deployed App

A typical MGX build flows as follows. The user articulates a goal in natural language; MGX proposes a plan and scaffolding; agents generate code, tests, and documentation; the user iterates via conversation and visual edits; and the app is previewed and deployed, often with a public URL. Updates in 2025 shortened the prompt-to-preview path, improved sharing defaults, and made the experience more mobile-friendly, reducing friction across the arc.[^6][^2]

## Feature Deep Dive

MGX’s features cohere around three pillars: a structured multi-agent team, a visual + conversational build environment, and operational tooling for collaboration and deployment.

Table 2 organizes these features and their real-world utility.

Table 2. Feature inventory and utility

| Category | Highlights | Real-world utility |
|---|---|---|
| Multi-agent roles & SOPs | PM/Architect/Engineer roles; transparent task handoffs | Produces specs, tests, and coherent scaffolds that mirror real dev practice[^15][^11] |
| New agents & modes | Iris deep-research agent; Race Mode (Max) | Faster research and higher accuracy on complex tasks[^6] |
| Visual builder | Drag-and-drop, design system, real-time preview | Speeds UI composition; lowers dev dependency[^1] |
| Templates & App World | Remix templates; replay step-by-step creation; showcase tab | Reduces ramp time; promotes best practices by example[^6] |
| Online code editor | Zero-setup, write/run/test in-browser | Enables quick patches, debugging, and iteration[^2] |
| Sharing & collaboration | Default public sharing; one-click social share; export options | Lightweight collaboration and discovery[^6] |
| Supabase Connect | Connect projects from homepage; edge functions for Pro | Eases data-backed app development[^6][^7] |
| Models & actions | Expanded model list; semantic actions | Flexibility to pick models; improved agent action semantics[^6] |
| Security & polish | Stronger password rules; clearer billing/security logic | Better governance and predictability[^6] |

MGX’s shared artifact orientation—plans, tests, code—distinguishes it from agents that primarily emit一次性 responses. This structure helps non-developers reason about outputs, and it simplifies hand-offs to technical stakeholders for review.[^11]

### Multi-Agent Architecture & SOPs

MGX’s meta-framework, MetaGPT, originated as an open-source project simulating a software company. That lineage carries into MGX: it coordinates role-based agents against SOPs, which yields more coherent applications than single-agent prompting typically achieves. This approach is especially visible in early artifacts—requirements, architecture, and test scaffolding—that lay the groundwork for iterative refinement.[^15][^11]

### Models & Modes

MGX’s model choices evolved through 2025. The platform integrated GPT-5, Gemini 2.5 Pro, Qwen3, and DeepSeek 3.1; it also introduced “Race Mode,” marketed as up to 3× more accurate for Max users, and a deep-research agent (Iris) to improve upstream discovery and synthesis. Model updates were paired with token optimization work that materially lowered multi-round development costs over time.[^6]

## Technical Capabilities & Performance

MGX is best understood as an app builder with progressively stronger technical affordances. Its claims span natural language programming, visual design, responsive layouts, custom domains, and multi-platform deployment. Operationally, MGX increased concurrency, improved token efficiency across rounds, expanded mobile support end-to-end, and added error detection and edge function support to make the experience more robust for real projects.[^1][^2][^6]

Table 3 highlights selected performance and capability updates from 2025.

Table 3. Performance highlights (2025)

| Area | Update | Impact |
|---|---|---|
| Token efficiency | ~38% reduction at the 5th dev round; ~98% at the 10th; ~56% average reduction | Lower credit burn in multi-round iteration[^6] |
| Concurrency & capacity | Server capacity and concurrency expansion (early March) | Fewer bottlenecks during peak usage[^6] |
| Mobile support | Complete end-to-end mobile browser experience | Expands viable build/debug contexts[^6] |
| Instant answers | Zero-wait responses for simple Q&A | Saves time and credits on trivial tasks[^6] |
| Error detection | Automatic terminal error detection | Faster fixes; fewer dead ends[^6] |
| Edge functions | Supabase Edge Functions for Pro | Extends server-side logic and webhook handling[^6] |
| UI polish | Refreshed interface; clearer prompts and navigation | Less cognitive load; better discoverability[^6] |

Collectively, these changes narrow the gap between prototype and production-leaning development—though the platform still requires human oversight for quality assurance.

### Integrations & Extensibility

Supabase Connect enables data-backed builds with fewer configuration detours; Pro users can write custom logic via edge functions, which is a pragmatic bridge between no-code convenience and backend flexibility. More broadly, MGX references API integrations and workflow orchestration for connecting to external services, but the depth and breadth of native connectors beyond Supabase remain less explicit in public materials.[^6][^7][^1]

## User Experience (UX) & Onboarding

The end-to-end flow is intentionally opinionated: describe, plan, scaffold, iterate, preview, and publish. Updates in 2025 reduced friction by defaulting to public sharing, adding one-click social sharing, providing an export function, and tightening the prompt-to-preview pathway. The team also shipped a redesigned use cases page and improved guidance for new users. Mobile support now covers end-to-end workflows, while a “Video Center” and an “App World Showcase” help onboard through tutorials and curated examples.[^6][^2]

Table 4 shows how major UX updates evolved through 2025.

Table 4. UX evolution timeline (2025)

| Version | UX-oriented changes | Why it matters |
|---|---|---|
| V1.2.5 | Video Center; Showcase tab; clearer connection alerts; security/billing clarity | Faster learning curve; fewer surprises[^6] |
| V1.2.3 | Annual plan; redesigned Use Cases; language switching; Replay in App World; Explorer/Affiliate programs | Better onboarding and community flywheel[^6] |
| V1.2.2 | Full UI refresh; “star” for chat lists; publish settings integrated with domain; default chat permissions | Faster publishing; privacy controls; better navigation[^6] |
| V1.1.9 | Instant answers; Engineer & Team Modes; improved sharing; AI Help Center | Speeds common tasks; clarifies role modes[^6] |
| V1.1.8 | Mobile end-to-end; promotional plan redemption; presentation PDF export | More complete mobile workflows; flexible trials[^6] |
| V1.1.7 | Email notifications; one-click Google auth; security improvements | Better awareness and security posture[^6] |
| V1.1.6 | Free Remix; App World enhancements; improved responsiveness | Lower-friction reuse and faster pages[^6] |

Two UX strengths stand out: MGX reduces decision fatigue with opinionated scaffolding, and it balances automation with visibility (e.g., “Replay” in App World lets users audit build steps). The trade-off is that orchestration can introduce debugging complexity when outputs regress or context is lost—see Risks below.[^6][^10]

## Pricing & Business Model

MGX’s pricing is straightforward but multi-dimensional. There are three plans (Free, Pro, Max), monthly versus annual billing, and flexible credit tiers. Credits function as a usage currency across generation and iteration, with daily caps and monthly bundles; rollover is allowed for one month. Pro and Max add private projects, downloads, badge removal, editing, and rollovers; Max adds 2× compute resources and Race Mode, marketed as up to 3× more accurate.[^5][^6]

Table 5 outlines the current plan structure.

Table 5. Plan comparison (USD)

| Plan | Monthly price | Annual price (per month) | Credits/month | Daily credits | Storage | Key features |
|---|---:|---:|---:|---:|---:|---|
| Free | $0 | $0 | — (7.5/day up to 25/mo) | 7.5 (25/mo cap) | 2GB | Unlimited sharing |
| Pro | $15.8 (discount), $20 (original) | $15.8 | 100 (default); 250; 350 | 7.5 | 10GB | Private projects; downloads; remove MGX badge; edit projects; rollovers |
| Max | $79 (discount), $100 (original) | $79 | 500 (default); 1000; 1500; up to 10000 | 7.5 | 40GB | All Pro features plus 2× compute; Race Mode; higher accuracy/power |

Billing policies are pragmatic. Upgrades take effect immediately (pay the difference), downgrades take effect after the current cycle (non-refundable), and credits can roll over for one month. The credit usage order is: daily credits first, then subscription credits, then bonus credits. Auto-renew applies to Pro and Max unless downgraded.[^5]

Table 6 distills billing mechanics.

Table 6. Billing policy summary

| Policy | Summary |
|---|---|
| Upgrade | Immediate effect; pay difference; billing cycle not reset |
| Downgrade | Effective next cycle; non-refundable; system warns on storage reduction |
| Cancellation | Downgrade to Free at any time; takes effect after current cycle |
| Rollover | Unused credits (including from upgrades/bonus/invites/redemption) roll over for one month |
| Credit order | Daily → subscription → bonus |

The credit economy is both a strength and a risk. It enables granular scaling, but without careful scoping and preview discipline, users can burn credits in exploratory loops. Treat credits like a budget: constrain briefs, use instant answers for trivial tasks, and iterate in smaller steps.[^5][^6]

## Recent Updates & Roadmap Signals

MGX’s 2025 cadence shows sustained investment in polish, accuracy, and community. The V1.2.x cycle introduced an annual plan discount (up to 21% off first-tier credits), a new research agent (Iris), “Race Mode,” semantic actions, a rebuilt PPT flow, refreshed UI, and broadened language support. Operational improvements targeted instant answers, Engineer/Team Modes, enhanced sharing, Supabase integration, storage handling, and notifications.[^6]

Table 7 summarizes major updates.

Table 7. Changelog summary (2025)

| Version | Date | Highlights | Category |
|---|---|---|---|
| V1.2.5 | 2025-10-22 | Video Center; Showcase; stronger password rules; clearer Supabase alerts; billing clarity; stability fixes | UX, Security, Billing |
| V1.2.3 | 2025-10-01 | Annual plan (21% first-tier discount); redesigned Use Cases; language switching; Replay; Explorer/Affiliate programs; default Engineer Mode | Billing, UX, Community |
| V1.2.2 | 2025-09-08 | UI refresh; simplified pricing (Free/Pro/Max); Iris; Race Mode; semantic actions; PPT rebuild; new models (GPT-5, Gemini 2.5, Qwen3, DeepSeek 3.1); sidebar star; domain integration; Supabase Connect; default chat permissions | UX, Features, Pricing |
| V1.1.9 | 2025-06-18 | Instant answers; Engineer & Team Modes; enhanced sharing; Supabase Edge Functions for Pro; AI Help Center; terminal error detection; model update | UX, Reliability, DevOps |
| V1.1.8 | 2025-05-09 | Mobile end-to-end; promotional plan redemption; conversation “scroll to latest”; Slidev PDF export; storage and UI improvements | UX, Mobile |
| V1.1.7 | 2025-04-03 | Email notifications; one-click Google auth; App World enhancements; security improvements; UI and terminal fixes | UX, Security |
| V1.1.6 | 2025-03-20 | Free Remix; App World like/upvote and credit costs; improved responsiveness; navigation updates | UX, Community |
| V1.1.4 | 2025-03-08 | Free plan message limit increased (3→5); improved navigation; “Continue/Remix” after interruptions | UX |
| V1.1.3 a/b | 2025-03-02 | Capacity and concurrency expansion; token optimization (38%→98% reductions across rounds) | Performance |

Signals of roadmap focus include accuracy (Race Mode), research depth (Iris), broader models, and UI governance. The Explorer and Affiliate programs suggest a growth strategy centered on community and creator-led adoption.[^6]

## Target Market & Use Cases

MGX addresses a broad spectrum of creators and operators. Use cases span AI website building, dashboards, chatbots, games, online programming, legacy modernization, presentations, and e-commerce. The platform is a natural fit for startups and solopreneurs validating ideas, developers accelerating scaffolding, marketers building campaign assets, and students or professionals needing quick prototypes.[^2][^10][^11]

Table 8 maps selected use cases to benefits and typical workflows.

Table 8. Use case mapping

| Use case | Value | Typical workflow |
|---|---|---|
| AI website builder | Fast sites from a brief; on-brand design | Describe business/brand → MGX proposes layout and copy → refine via conversation → deploy with custom domain[^2] |
| Dashboard builder | Interactive analytics from simple questions | Define KPIs → connect data (e.g., Supabase) → agent-generated charts and filters → iterate → publish[^2][^6][^7] |
| Chatbot builder | 24/7 triage and customer service | Specify knowledge sources → define flows/escalations → test in sandbox → deploy web or integrate[^2][^1] |
| Game builder | Playable prototypes in minutes | Describe game idea/world/rules → agents create assets/logic → refine controls/scoring → share[^2] |
| Online code editor | Zero-setup coding and tests | Write/run code in-browser → leverage error detection → share or export artifacts[^2][^6] |
| Presentation maker | Polished slides from notes | Input outlines → AI generates structure/design → export to PDF → iterate[^2][^6] |
| Legacy modernization | Reduce tech debt via refactors | Provide repo → MGX proposes migration plan → apply changes iteratively → run tests → deploy sample[^2][^10] |

These workflows share a pattern: MGX compresses the first 60–80% of effort; a human then addresses domain-specific nuance and non-functional requirements.

## User Reviews & Sentiment

Public reviews portray MGX as an accelerator with caveats. Product Hunt reviewers highlight fast idea-to-prototype velocity, a clean UI, and a team-like structure that produces coherent artifacts—requirements, plans, and scaffolds. The most common pain points involve context handling, integration depth, occasional bugs, and credit burn in trials. A representative negative review cites project-breaking defects and unresponsive support, underscoring the need for diligence.[^9]

Third-party coverage is broadly aligned: MGX excels at scaffolding and rapid prototyping, but it behaves like a strong junior developer—fast and prolific, yet requiring supervision, tests, and hardening for production workloads.[^10][^11]

Table 9 synthesizes sentiment themes.

Table 9. Sentiment summary

| Theme | Positive mentions | Negative mentions | Representative insights |
|---|---:|---:|---|
| Speed to prototype | High | — | “Fast idea-to-prototype flow”[^9] |
| UI/UX cleanliness | Medium | — | “Clean UI,” “smoother experience”[^9][^6] |
| Multi-agent structure | High | — | “AI dev team” helps organize projects[^9][^11] |
| Context handling | — | Medium | “Weak context” for nuanced tasks[^9][^10] |
| Reliability/stability | — | Medium | Reports of bugs, broken links, regressions[^9][^11] |
| Integration depth | — | Medium | Desire for deeper, turnkey connectors[^9][^10] |
| Pricing/credit burn | — | Low–Medium | Costs can creep in exploratory loops[^9][^10] |

The bottom line: MGX is a promising accelerator for most teams, but governance matters.

## Strengths, Weaknesses, Risks, and Mitigations

Table 10 frames MGX’s SWOT-style profile with mitigations.

Table 10. SWOT with mitigations

| Aspect | Details | Mitigations |
|---|---|---|
| Strengths | Rapid prototyping; structured multi-agent SOPs; accessible UI; generous free tier; growing model list; one-click deployment | Use Engineer Mode for focused tasks; leverage templates and Replay to learn patterns[^6][^11] |
| Weaknesses | Uneven reliability on complex logic; debugging across agents can be tricky; occasional regressions; limited native integrations publicly documented | Add human-in-the-loop review; write tests; constrain briefs; prefer incremental changes[^10][^11] |
| Risks | Credit burn during exploration; context loss leading to rework; vendor abstraction obscuring model costs | Monitor credit usage; use instant answers for trivial tasks; set token budgets; export artifacts for cost transparency[^6][^10] |
|  | Integration gaps | Use Supabase Connect and edge functions where feasible; fall back to APIs and webhooks[^6][^7] |
|  | Support responsiveness (anecdotal) | Pilot with low-stakes projects; maintain backups/exports; keep internal champions engaged[^9] |

Treat MGX as a force multiplier for the first 60–80% of work; budget time and ownership for the remaining 20–40%, where domain nuance, hardening, and governance dominate.

## Competitive Positioning

MGX is positioned between no-code builders and developer-centric AI coding tools. Relative to general multi-agent frameworks, MGX is more opinionated and faster to productive scaffolding; compared to IDE-centric tools, MGX trades some control for accessibility and end-to-end convenience.[^11][^12][^19]

Table 11 compares MGX to four categories.

Table 11. Competitor comparison

| Category | Strengths | Limitations | Best fit |
|---|---|---|---|
| MGX | Structured multi-agent SOPs; fast scaffolding; accessible UX; one-click deployment | Reliability variance; integration depth not fully explicit; credit burn risk | MVPs, internal tools, dashboards, chatbots |
| Cursor (AI-native IDE) | Deep IDE integration; developer-first control; local workflows | Less opinionated for non-devs; more setup | Daily developer workflows, production hardening |
| Devin (autonomous agent) | Autonomy narrative | Adoption and reliability questions; not IDE-centric | Experimental autonomous coding[^13][^14] |
| LangChain (framework) | Composable components; flexible | Steeper learning curve; slower time-to-app | Custom agentic apps by developers[^11] |
| AutoGen (multi-agent) | Flexible conversational multi-agent setups | Less structured for app delivery | Research, novel agent configurations[^11] |

The takeaway: if your primary constraint is time-to-value and you value opinionated scaffolding, MGX is compelling. If your team optimizes for deep control, observability, and local dev ergonomics, an IDE-centric tool may be preferable.

## Strategic Recommendations

Adoption playbooks vary by profile. Table 12 outlines a fit guide with practical steps.

Table 12. Adoption fit guide

| Profile | Recommended plan | Sample workflow | Quick wins | Pitfalls |
|---|---|---|---|---|
| Founder/PM validating an idea | Free → Pro | Describe app; remix template; iterate; deploy landing page | Launch MVP in a day; test messaging | Over-scoping v1; credit burn |
| Internal ops/analytics team | Pro | Build dashboard; connect Supabase; set KPIs; iterate | Replace spreadsheets; automate reports | Ignoring data governance |
| Solo dev prototyping | Pro or Max | Scaffold in MGX; export to repo; harden with tests | Speed past boilerplate | Treating scaffolding as production |
| Marketing/launch pages | Free → Pro | Generate landing page; A/B test content; connect domain | Faster campaigns | Overreliance on generic copy |
| Agency proofs-of-concept | Pro/Max (higher credits) | Produce 2–3 concepts; demo to client; refine | Client alignment in hours | Insufficient change control |

Success tips:
- Start small and iterate; constrain briefs with acceptance criteria and edge cases.
- Adopt a review loop: lint, test, and benchmark generated code.
- Instrument early with logging and tracing; expect refactors for critical paths.
- Budget credits and watch daily usage; use instant answers for trivial tasks.[^10][^5][^6]

## Information Gaps

Several areas merit further diligence before enterprise adoption:
- Enterprise security, compliance, and data governance specifics (e.g., SOC 2, ISO 27001, GDPR DPA).
- Detailed model list and pricing per token/runtime beyond what is publicly stated.
- Objective performance benchmarks beyond cited SWE-Bench Lite figures.
- Real-world case studies with verifiable deployment, cost savings, and SLA outcomes.
- Integration catalog beyond Supabase (CRM/ERP/SaaS connectors, SSO, secrets management).
- Customer support SLAs and channel availability.
- Exact “2× compute” metrics and cost predictability at scale.
- iOS/Android store submission success rates and approval timelines.[^1][^6][^11]

These gaps do not negate MGX’s utility for prototyping and internal tooling, but they are essential for regulated or mission-critical deployments.

## Appendix

Table 13 cross-references claims to sources.

Table 13. Reference crosswalk

| Section/claim | Source(s) | Notes |
|---|---|---|
| Platform overview (AI dev team; no-code) | [^1][^2] | Homepage and Use Cases |
| Multi-agent SOP lineage | [^15] | MetaGPT framework origins |
| Model list, Race Mode, Iris | [^6] | V1.2.2 notes |
| Token optimization rounds | [^6] | V1.1.3 a/b |
| UI refresh, sharing defaults, mobile end-to-end | [^6] | V1.2.2; V1.1.8; V1.1.9 |
| Supabase Connect and Edge Functions | [^6][^7] | V1.1.9; Support article |
| Pricing tiers and policies | [^5] | Pricing page |
| Annual plan discount details | [^6] | V1.2.3 |
| Explorer/Affiliate programs | [^6][^8] | V1.2.3; Affiliate TOS |
| UX/user sentiment themes | [^9][^10][^11] | PH reviews; Sider; Skywork |
| Competitive framing | [^11][^12][^13][^19] | Skywork; PH launches; Builder.io; Artificial Analysis |

Glossary:
- Multi-agent SOPs: Standard Operating Procedures coordinating AI agents in role-based workflows (PM, Architect, Engineer).[^15]
- Race Mode: A MGX accuracy mode for Max users, marketed as up to 3× more accurate on eligible tasks.[^6]
- Credits: Usage units consumed during generation/iteration, governed by daily caps and monthly bundles, with rollover rules.[^5]
- Engineer/Team Modes: UX and role modes introduced to streamline focused dev tasks and collaboration.[^6]

---

## References

[^1]: MGX (MetaGPT X) – Your AI Dev Team for Vibe Coding. https://mgx.dev/
[^2]: MGX Use Cases: AI Coding Scenarios. https://mgx.dev/usecases
[^3]: MGX: AI Coding Website (Use Case). https://mgx.dev/usecases/ai-coding-website
[^4]: MGX: Online Code Editor (Use Case). https://mgx.dev/usecases/online-code-editor
[^5]: MGX Pricing. https://mgx.dev/pricing
[^6]: MGX Changelog (2025 updates). https://support.mgx.dev/en/articles/12174667-changelog
[^7]: MGX Help Center: Supabase Connect. https://support.mgx.dev/en/articles/12129788-supabase-connect
[^8]: MGX Affiliate Terms of Service. https://support.mgx.dev/en/articles/12128527-affiliate-terms-of-service
[^9]: MGX (MetaGPT X) on Product Hunt. https://www.producthunt.com/products/metagpt-x
[^10]: Sider.ai: MetaGPT (MGX) Review 2025. https://sider.ai/blog/ai-tools/metagpt-review-2025-is-mgx-the-no-code-ai-agent-builder-you-ve-been-waiting-for
[^11]: Skywork.ai: MGX Deep Dive (2025). https://skywork.ai/skypage/ko/MetaGPT-X-(MGX)-Deep-Dive:-Why-It%E2%80%99s-the-Most-Lovable-AI-Co-developer-You%E2%80%99ll-Meet-in-2025/1972580997544996864
[^12]: Product Hunt: MGX Launches. https://www.producthunt.com/products/metagpt-x/launches
[^13]: Builder.io: Devin vs Cursor Comparison. https://www.builder.io/blog/devin-vs-cursor
[^14]: Reddit: Devin vs Cursor vs MGX discussion. https://www.reddit.com/r/foundationagents/comments/1ncipal/mgx_vs_devin_vs_cursor_which_feels_more_like_a/
[^15]: Foundation Agents: MetaGPT project overview. https://foundationagents.org/projects/metagpt/
[^16]: Foundation Agents: OpenManus project overview. https://foundationagents.org/projects/openmanus/
[^17]: Foundation Agents (Home). https://foundationagents.org/
[^18]: DeepWisdom: MetaGPT (Company/Framework site). https://www.deepwisdom.ai/
[^19]: Artificial Analysis: Coding Agents Comparison. https://artificialanalysis.ai/insights/coding-agents-comparison