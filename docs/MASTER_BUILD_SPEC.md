# FOUNDEX — Master Build Specification

**Purpose:** Working implementation brief for Codex and contributors.  
**Status:** Planning only — repository audit required before implementation.  
**Version:** 0.3

## 1. Product definition

FOUNDEX is an AI-powered Founder Operating System with one central AI business partner and a visual venture workspace. Its first product hypothesis focuses on solo software founders with an existing product and fewer than ten paying customers. The long-term vision is broader; the MVP must remain narrow.

Core loop: **Understand → Identify → Commit → Act → Verify → Adapt**.

## 2. Non-negotiable principles

- AI and workspace must use the same venture context.
- Do not fabricate metrics, evidence, completion states, research or customer feedback.
- Distinguish user-provided facts, sourced evidence, assumptions and AI inferences.
- Keep the founder in control; propose consequential actions and request approval.
- Make the product useful when AI is unavailable.
- Keep navigation stable and adaptive surfaces explainable.
- Do not begin implementation until the repository audit is reviewed and approved.

## 3. Primary navigation

1. Command Centre
2. AI Partner
3. Experiments
4. Intelligence
5. Venture Space
6. Settings

Use a persistent desktop sidebar and accessible responsive navigation on smaller screens. The active venture must be visible and switchable without mixing venture data.

## 4. Screen requirements

### Command Centre
Show venture selector and stage, a concise situation summary, active experiments, pending decisions, recent evidence, explained priorities and a clear next action. Empty states must teach without inventing data.

### AI Partner
Provide a persistent conversation scoped to the selected venture, Ask/Think/Action modes, context references, structured proposals, approve/edit/reject controls and clear uncertainty indicators. Simulated AI must be labelled in prototypes. Production AI must be server-mediated.

### Experiments
Provide overview and filters, guided/manual creation, detail view with original commitment and revisions, and evaluation comparing prediction with actual result. Lifecycle: Draft, Committed, Active, Completed, Evaluated, Archived. Never silently overwrite the original commitment.

### Intelligence
Provide Evidence Ledger, Assumptions, Decisions, Insights and Contradictions. Separate raw evidence, AI interpretation and founder-confirmed conclusions.

### Venture Space
Provide Overview, Product, Customers, Resources, Goals, Documents and Settings. Keep venture records isolated.

### Settings
Provide account/workspace preferences, system/light/dark theme, AI proactivity and explanation-depth preferences, and data controls when supported. Do not expose internal service URLs or secrets.

## 5. Onboarding flow

1. Welcome and authentication.
2. Select current venture stage.
3. Conversational discovery of venture and current challenge.
4. Visual editable venture profile.
5. Capture skills, resources, time and budget constraints at a useful level.
6. AI summarises the situation and identifies uncertainties.
7. Founder reviews and confirms the summary.
8. Enter Command Centre.

Allow skipping optional questions and editing later. Mark AI inferences and do not treat them as confirmed facts without user confirmation.

## 6. AI behaviour contract

One central AI partner should orchestrate context retrieval and model calls. Ask, Think and Action are interaction modes, not separate agents.

The AI should retrieve only authorised context for the selected venture; link internal records where possible; state when evidence is missing, stale or conflicting; ask when a critical uncertainty cannot be safely inferred; return structured proposals for record-changing actions; and never claim a tool action succeeded until verified. Autonomous external actions are outside the MVP.

## 7. Design system

Follow [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). Brand direction: **Obsidian × Burgundy** — mostly charcoal, black and neutral surfaces, with burgundy used selectively as a signature accent. The product should feel like a mature professional SaaS tool, not a student demo.

## 8. Proposed technical direction (subject to audit)

- Frontend: React, TypeScript, Vite.
- Backend: Python, FastAPI, Pydantic.
- Database: PostgreSQL.
- AI: server-side orchestration with provider abstraction, structured outputs, context retrieval, timeouts and usage/cost controls.
- Testing: frontend component/interaction tests; backend unit/API tests; integration tests for permissions and venture isolation.

Do not add queues, vector databases, graph databases, microservices or complex agent frameworks without a demonstrated requirement.

## 9. Core data concepts

User, Workspace, WorkspaceMembership (future), Venture, VentureProfile, VentureResource, Experiment, ExperimentRevision, ExperimentPrediction, ExperimentResult, Evidence, Assumption, Decision, Insight, Conversation, Message, ActionProposal, ActivityRecord and UserPreference.

Every venture-scoped record must have a clear ownership path and server-enforced access boundary. Final schema follows repository audit.

## 10. Security and approval

- Store secrets only in server-side environment configuration or a managed secret store.
- Commit `.env.example` with placeholder names only; never commit real credentials.
- Validate and authorise every backend request.
- Enforce venture/workspace isolation in queries and tests.
- Do not trust client-supplied ownership identifiers.
- Add rate limits and AI usage controls.
- Require explicit confirmation for external publishing, messaging, purchases, payments or irreversible operations.
- Keep auditable records of proposals, approvals and results.

## 11. Quality gates

Before a milestone is complete: run relevant tests, lint/type checks and production build; check keyboard navigation, focus, semantics and responsive layouts; verify loading/empty/error/unavailable states; check diffs for secrets; test venture isolation; and report files changed, commands run, results and limitations. Never claim tests passed if they were not run.

## 12. Milestone sequence

### M0 — Repository audit (no implementation)
Inspect repository, branches, files, dependencies, code and docs. Report current structure and technology, reusable assets, gaps, proposed structure/dependencies, data/API proposal, design-system approach, security/deployment risks, milestone plan and unresolved decisions. Wait for approval.

### M1 — Design system
Implement tokens, typography, layout primitives, accessible controls and theme support after M0 approval.

### M2 — Application shell
Build responsive navigation, venture selector, top bar, route structure and page states using clearly labelled sample data.

### M3 — Venture foundation
Implement authentication strategy, venture CRUD, profile editing and server-side isolation.

### M4 — Command Centre
Build persisted, evidence-linked summaries, priorities, experiments and decisions. No fabricated analytics.

### M5 — Experiment engine
Implement guided/manual creation, lifecycle, commitment preservation, revisions, results and evaluation.

### M6 — Intelligence layer
Implement evidence, assumptions, decisions, insights and relationships.

### M7 — AI Partner
Add server-side AI integration, context retrieval, structured proposals, error handling, cost controls and approval flow.

### M8 — Quality and release
Complete security review, tests, accessibility checks, documentation, deployment configuration and release checklist.

## 13. First instruction to Codex

> Do not implement, refactor, install dependencies, generate scaffolding or modify files yet. First inspect the repository and its current state. Read the documentation, identify existing code and configuration, and report the M0 repository audit. Compare the current state with this specification. Flag contradictions, missing decisions, risks and unnecessary complexity. Propose a concrete implementation plan with files and dependencies. Wait for my explicit approval before changing anything.

## 14. MVP definition of done

A founder can create a venture, describe its situation, see a grounded Command Centre, create a guided or manual experiment, preserve the original commitment, record evidence and results, evaluate the outcome and see linked intelligence records. The AI Partner retrieves the correct venture context and proposes structured next steps without bypassing approval. Core records remain usable when AI is unavailable.
