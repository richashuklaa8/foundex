# FOUNDEX — Product Requirements Document

**Tagline:** From idea to enterprise.  
**Status:** Product definition — pre-implementation  
**Version:** 0.3

## 1. Product vision

FOUNDEX is an AI-powered Founder Operating System that helps people make better venture decisions and turn those decisions into verified progress. Its long-term journey is **Idea → Validation → Product → Launch → Operations → Growth**. Founders can enter at the stage they are actually in.

FOUNDEX combines a visual venture workspace with one always-available AI business partner. Both share venture context. It must be more than a chatbot that gives startup advice or a dashboard that stores manually entered data.

## 2. Initial target-user hypothesis

The first market hypothesis is solo software founders who already have a product or early version, but have fewer than ten paying customers and are unsure what to do next. This is a hypothesis to validate, not a proven market fact. The broader vision remains the long-term direction; the MVP should solve a narrow, recurring problem.

## 3. Core operating loop

**Understand → Identify → Commit → Act → Verify → Adapt**

Understand the venture and constraints; identify the most important uncertainty; commit to a measurable action; act; verify what happened; and adapt based on evidence.

A structured experiment (working concept: **Sealed Bet**) captures an action, audience, success metric, deadline and founder prediction before the outcome is known. Preserve the original commitment after the experiment starts.

## 4. Product principles

1. Evidence before confidence: distinguish sourced facts, user statements, assumptions and AI interpretations.
2. Execution over advice: recommendations should become actions, decisions or experiments.
3. Founder control: require approval before consequential external actions.
4. Beginner-friendly explanations without hiding trade-offs.
5. Bootstrapped by default: prefer practical low-cost approaches and disclose costs and free-tier limits.
6. Persistent venture context across sessions.
7. Honest progress: never invent metrics, customers, validation or completed work.
8. Adaptive but predictable workspace; do not hide records or unexpectedly change navigation.

## 5. Primary navigation

- **Command Centre:** current situation, priorities, active experiments and pending decisions.
- **AI Partner:** Ask, Think and Action modes.
- **Experiments:** create, track and evaluate tests.
- **Intelligence:** evidence, assumptions, decisions, insights and contradictions.
- **Venture Space:** profile, product, customers, resources, goals and documents.
- **Settings:** account, workspace and AI preferences.

## 6. Functional requirements

### Onboarding
Use conversational discovery plus a visual editable profile. Capture venture stage, problem, target customer, product, current challenge, skills, resources and constraints. Allow skipping and later editing. Distinguish user-provided facts from AI inferences and ask the founder to confirm the initial summary.

### Command Centre
Show the active venture, stage, grounded situation summary, active experiments, pending decisions, recent evidence and a small number of explained priorities. Never show fabricated progress percentages, traction or business-health scores.

### AI Partner
- **Ask:** explain, answer and retrieve venture context.
- **Think:** compare options and challenge assumptions.
- **Action:** prepare structured proposals for review.

These are modes of one partner, not separate bots. Proposals include purpose, rationale, evidence, expected outcome, uncertainty and risks, with approve/edit/reject controls.

### Experiments
Support guided and manual creation. Capture title, assumption, action, audience, success metric, threshold, deadline, prediction, reasoning, evidence, actual result, interpretation and next action.

Lifecycle: **Draft → Committed → Active → Completed → Evaluated → Archived**.

Preserve the original commitment; record later changes as revisions or new experiments. Outcomes: successful, unsuccessful, inconclusive or incomplete.

### Intelligence
Maintain evidence with provenance, date and verification status; assumptions and status; decisions and rationale; insights and contradictions. Separate raw evidence, AI interpretation and founder-confirmed conclusions.

### Venture Space
Provide overview, product, customers, resources, goals, documents and settings. Support multiple ventures with isolated records and context.

## 7. MVP scope

**In scope:** account/workspace foundation; venture creation and profile; hybrid onboarding; grounded Command Centre; AI Partner with Ask/Think/Action proposal patterns; guided/manual experiments; lifecycle and commitment preservation; basic evidence, assumptions and decisions; preferences and themes; useful non-AI states.

**Deferred:** autonomous coding agent and repository write access; automatic outreach, publishing, payments or purchases; complex multi-agent orchestration; advanced predictive analytics; full CRM/accounting/legal workflows; claims of product-market fit inferred from weak signals.

## 8. Bootstrapped founder support

Prefer free/open-source tools and low-cost validation. Explain unavoidable costs, free-tier limits and scaling costs. Avoid spending before evidence supports it. Never promise that a business can be started or scaled at zero cost or that revenue is guaranteed.

## 9. Validation

Interview and observe founders outside the builder's immediate circle. Test problem frequency, current alternatives, whether the workflow changes decisions, whether users complete and revisit experiments, and whether they show willingness to pay. Numerical go/no-go thresholds are hypotheses, not universal rules.

## 10. Trust, privacy and safety

Isolate venture data by authenticated user/workspace. Protect secrets and never commit API keys. Require approval before external, irreversible, financial or public actions. Keep an audit trail. Design data export and deletion. Do not present AI output as legal, tax, investment or professional advice.

## 11. Open questions

- Which experiment types matter most?
- What evidence can be verified in v1?
- Which model/provider balances quality and cost?
- What persistence and collaboration model is necessary?
- Which privacy and retention controls are needed before external beta?

## 12. Release principle

Build the smallest complete loop that helps a founder make one better decision, take one measurable action and learn from its real outcome. Expand only when user evidence justifies it.
