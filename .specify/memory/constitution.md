<!--
Sync Impact Report
- Version change: 0.0.0 → 1.0.0
- Modified principles:
  - PRINCIPLE_1_NAME → I. Specification-First Delivery
  - PRINCIPLE_2_NAME → II. Independent Story Boundaries
  - PRINCIPLE_3_NAME → III. Evidence-Backed Implementation
  - PRINCIPLE_4_NAME → IV. Text-First Automation Interfaces
  - PRINCIPLE_5_NAME → V. Observability & Knowledge Continuity
- Added sections:
  - Delivery Constraints & Standards
  - Development Workflow & Quality Gates
- Removed sections: None
- Templates requiring updates (✅ updated / ⚠ pending):
  - ✅ .specify/templates/plan-template.md
  - ✅ .specify/templates/spec-template.md
  - ✅ .specify/templates/tasks-template.md
- Follow-up TODOs: None
-->

# Spec-Driven Dev Lab Constitution

## Core Principles

### I. Specification-First Delivery
No implementation task may begin until a feature spec, research notes, and an
implementation plan are ratified and traceable in `/specs/<feature>/`. Specs
MUST capture user scenarios, measurable success criteria, and gating risks. Any
work-in-progress change that violates the approved scope requires an amended
spec before commits merge. Rationale: guard against code-first drift by forcing
alignment on value, constraints, and review artifacts upfront.

### II. Independent Story Boundaries
Each user story defined in specs MUST deliver standalone value, include a clear
acceptance test, and be executable without other in-flight stories. Plans and
task lists MUST preserve this independence so features can be released or rolled
back per story without blocking others. Rationale: isolated slices lower risk
and enable rapid validation with stakeholders.

### III. Evidence-Backed Implementation
Testing assets (contract, integration, unit) MUST be authored and failing before
feature code ships. Every pull request MUST cite the specific tests or manual
checks that prove the work. Research artifacts MUST document benchmarks or
competitive findings that justify chosen approaches. Rationale: decisions are
only accepted when objectively verifiable.

### IV. Text-First Automation Interfaces
All tooling, commands, and runtime helpers MUST expose deterministic text-based
interfaces (CLI commands, stdin/stdout contracts, JSON output when structured
data is needed). GUI-only flows are prohibited. Commands MUST remain
environment-agnostic so they can run inside automation without additional
orchestration. Rationale: text I/O keeps workflows scriptable, testable, and
auditable.

### V. Observability & Knowledge Continuity
Every artifact (specs, plans, tasks, scripts) MUST document version, ownership,
and rationale for significant decisions. Logs from automation MUST default to
structured, timestamped entries with sufficient context to diagnose failures.
When delivery risks or exceptions occur, they MUST be captured in the relevant
spec or plan before work proceeds. Rationale: continuity protects the lab from
context loss across handoffs.

## Delivery Constraints & Standards

- Source repositories MUST remain automation-ready: linting, testing, and
  documentation commands run headless with deterministic output.
- Accepted technology choices MUST be recorded inside the plan template’s
  Technical Context section; ad-hoc deviations require constitution waivers.
- Security and compliance defaults: secrets never committed, data handling
  documented, and dependencies tracked with license notes inside specs.
- Performance or scale promises stated in specs automatically become binding
  obligations for implementation and validation plans.

## Development Workflow & Quality Gates

1. **Constitution Check** – `/speckit.plan` MUST confirm every principle is met
   before Phase 0 research begins. Violations require documented mitigation in
   the Complexity Tracking table.
2. **Plan Delivery** – Plans MUST enumerate documentation and source structures
   with real paths plus command references for validation.
3. **Spec + Tasks Sync** – Specs feed `/speckit.tasks`; tasks MUST preserve story
   isolation, explicitly mark parallel-safe work, and cite the files they touch.
4. **Execution Loop** – Implementation proceeds per story: write failing tests,
   implement, validate via CLI commands, update docs, and capture evidence.
5. **Gate Reviews** – Prior to merge, reviewers MUST confirm artifacts are in
   sync (spec ↔ plan ↔ tasks) and observability hooks exist for runtime checks.

## Governance

- **Amendments** – Proposed changes require a PR referencing the constitution
  delta, updated templates, and rationale. Approval requires 2 maintainers or 1
  maintainer plus an automation proof (e.g., command output) demonstrating
  compliance.
- **Versioning** – Semantic versioning applies: MAJOR for incompatible principle
  changes, MINOR for new principles/sections, PATCH for clarifications.
- **Compliance Reviews** – Every feature plan MUST include a Constitution Check
  section quoting impacted principles. Quarterly, the lab reviews recent specs
  and plans to confirm adherence and logs outcomes in `/docs/compliance.md` (or
  the successor record).

**Version**: 1.0.0 | **Ratified**: 2026-02-15 | **Last Amended**: 2026-02-15
