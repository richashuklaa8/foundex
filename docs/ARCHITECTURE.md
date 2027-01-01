# FOUNDEX — Architecture Proposal

**Status:** Provisional — validate during repository audit  
**Version:** 0.2

## 1. Architecture goals

- Keep the first release understandable and maintainable for a small team.
- Support a React/TypeScript client and Python API.
- Keep authentication, authorisation, business rules and AI credentials on the server.
- Persist venture context and relationships reliably.
- Make AI optional to core record-management workflows.
- Avoid premature microservices and infrastructure complexity.

This is a proposal, not an instruction to scaffold the stack before M0. Codex must inspect the repository and report necessary changes first.

## 2. Proposed high-level architecture

```text
Browser
  |
  v
React + TypeScript + Vite
  | HTTPS / JSON API
  v
FastAPI application
  |-- Authentication and authorisation
  |-- Venture and experiment domain services
  |-- Evidence and decision services
  |-- AI orchestration and context retrieval
  |-- Audit/activity service
  |
  v
PostgreSQL
  |-- Venture-scoped records
  |-- Experiments and revisions
  |-- Evidence, assumptions and decisions
  |-- Conversations and proposals
```

The initial deployment may run the API as one modular application rather than separate services.

## 3. Technology proposal

### Frontend
- React
- TypeScript
- Vite
- Consistent component and token system
- Client-side routing
- Typed API client and validated response handling

Choose additional libraries only after checking existing dependencies. Avoid overlapping state or UI libraries.

### Backend
- Python
- FastAPI
- Pydantic for request/response validation
- Clearly defined service and data-access layers
- Versioned API routes

### Database
- PostgreSQL for durable relational data and venture isolation.
- Select migration tooling after repository audit.
- Add indexes based on real query patterns.
- Do not introduce vector or graph databases in the MVP without a proven need.

## 4. Suggested repository layout

```text
foundex/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   ├── lib/
│   │   ├── styles/
│   │   └── types/
│   ├── public/
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── repositories/
│   ├── tests/
│   └── pyproject.toml
├── docs/
├── .env.example
├── .gitignore
└── README.md
```

This is a target proposal, not a requirement to create empty folders immediately. Prefer meaningful structure when implementation starts.

## 5. Domain boundaries

Initial modular domains: identity and workspace access; venture profile and resources; experiments and revisions; evidence and intelligence records; conversations and AI action proposals; preferences and activity history.

Keep domain logic separate from HTTP route handlers and model-provider code. Avoid circular dependencies.

## 6. Data model candidates

| Entity | Responsibility |
|---|---|
| User | Authenticated account identity |
| Workspace | Container for ventures |
| WorkspaceMembership | Optional future collaboration/access model |
| Venture | Venture identity, stage and owner workspace |
| VentureProfile | Problem, customer, product and situation |
| VentureResource | Skills, time, budget and constraints |
| Experiment | Question, action, audience, metric and lifecycle |
| ExperimentRevision | Auditable changes after commitment |
| ExperimentPrediction | Original prediction and reasoning |
| ExperimentResult | Observed outcome and interpretation |
| Evidence | Source, provenance, date and verification |
| Assumption | Belief being tested and current status |
| Decision | Choice, rationale and supporting records |
| Insight | Derived learning with provenance |
| Conversation / Message | Venture-scoped AI interaction history |
| ActionProposal | Proposed change awaiting founder decision |
| ActivityRecord | Audit-friendly event history |
| UserPreference | Theme, proactivity and explanation preferences |

Use stable IDs, timestamps and explicit relationships. Every venture-scoped entity needs a clear ownership path. Review exact schema and constraints before migrations.

## 7. API boundary proposal

Illustrative route groups:
- `/api/v1/auth`
- `/api/v1/workspaces`
- `/api/v1/ventures`
- `/api/v1/ventures/{venture_id}/experiments`
- `/api/v1/ventures/{venture_id}/evidence`
- `/api/v1/ventures/{venture_id}/assumptions`
- `/api/v1/ventures/{venture_id}/decisions`
- `/api/v1/ventures/{venture_id}/conversations`
- `/api/v1/action-proposals`
- `/api/v1/preferences`

Define schemas, pagination, error format and authorisation rules before implementation. Never trust a client-supplied venture ID without checking access.

## 8. AI orchestration

Keep AI calls on the backend. A central orchestration service should:
1. Authenticate the user and resolve the selected venture.
2. Retrieve only authorised, relevant venture context.
3. Assemble a bounded prompt/context package.
4. Call a provider through a replaceable adapter.
5. Validate structured output.
6. Return an answer or action proposal with provenance and uncertainty.
7. Persist the interaction and approved changes where appropriate.

Add timeouts, safe retries, rate limits, usage/cost tracking and provider error handling. Do not let model output directly execute privileged operations.

## 9. Security and privacy

- Enforce access control server-side on every venture-scoped request.
- Test cross-venture and cross-user access denial.
- Keep provider keys and session secrets on the server.
- Use secure authentication/session practices for the chosen deployment.
- Validate input and output; protect against prompt injection in retrieved material.
- Apply rate limiting and abuse controls.
- Record consequential changes and approvals.
- Define retention, export and deletion before external beta.
- Never commit real environment files or credentials.

## 10. Testing strategy

- Backend unit tests for domain rules and validation.
- API tests for authentication, permissions and errors.
- Integration tests for database relationships and venture isolation.
- Frontend component and interaction tests.
- End-to-end tests for onboarding, experiment lifecycle and evaluation.
- AI tests with deterministic mocks for schema validation, context isolation and failures.
- Build, lint and type checks in continuous integration.

## 11. Deployment and operations

Deployment provider and topology remain undecided. Before choosing, document free-tier and usage limits, database persistence and backup options, environment-variable management, build/release process, logs and monitoring, expected AI costs, and data-region/privacy implications.

A free tier is not a guarantee of permanently free operation. Do not commit to a provider until requirements and limits are checked.

## 12. Decisions intentionally deferred

Authentication provider and session strategy; ORM and migration tooling; AI provider/model; hosting provider; background jobs; search/vector retrieval; collaboration permissions; billing/subscriptions.

Decide these through the M0 repository audit and focused technical evaluation. Do not add infrastructure without a concrete MVP need.
