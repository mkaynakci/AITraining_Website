# CodeEvals Evidence Framework (CEF) v2.0

*Expert-led AI evaluation methodology.*

*Real-world engineering challenges. Controlled execution. Evidence over assertions.*

Status: **proposed methodology**. Version 2.0 builds on Framework v1.0 and the Engineering Expertise brief. The thresholds and targets below are design targets. They will be validated through pilot studies and reviewer calibration, and are not yet published results.

---

## 1. What changed from v1.0

| Area | v1.0 | v2.0 |
|---|---|---|
| Structure | 6 sequential steps | 4 phases (Task Engineering, Controlled Execution, Independent Verification, Quality Assurance), 10 stages, 4 hard quality gates |
| Rubric quality | Atomic, objective, verifiable, calibrated | Adds **discriminating**: every rubric is validated against a golden, a null and a flawed solution before use |
| Agent claims | "Do not award credit for claims" | **Claim ledger**: every claim is recorded as verified, contradicted or unverifiable, and reported as a *claim accuracy* metric |
| Run count | One run per agent | **k trials per agent** (k ≥ 3 by default); reports mean, spread, pass@k and pass^k |
| Production depth | Mentioned in the expertise brief | **Four production lenses** (correctness, latency, throughput, resilience) built into the rubrics with measurable checks |
| Failures | "Critical failures may block acceptance" | A defined **critical-failure taxonomy** and severity levels |
| Complexity | L1–L5 by description | L1–L5 derived from a **5-factor scoring matrix** |
| Reviewer assurance | Primary, independent, adjudication | Adds a sampling policy, agreement targets and calibration anchors |
| Integrity | Protect hidden fixtures | Adds **contamination controls**: original tasks, a private held-out split, canary strings, rotation |
| Efficiency | 5% weight | Declared **budget** (turns, time, tokens or cost) with efficiency metrics reported |

---

## 2. Principles

1. **Authentic tasks, not puzzles.** Every task starts from a real repository and a realistic business need.
2. **Outcomes, not implementations.** We assess observable behaviour and don't require one particular design.
3. **Evidence over assertions.** An agent's statements are treated as claims to test, not as results.
4. **Unverified is not passed.** A check that can't be run is reported as *unverified* and never quietly given credit.
5. **Reproducible by default.** Every run uses fixed inputs and can be re-run from the evidence pack.
6. **Measure variance.** Coding agents give different results on each run, so a single run is an anecdote, not a measurement.
7. **Production standards.** Correctness under load, failure and change, judged by engineers who have run trading systems in production.

---

## 3. Lifecycle: 4 phases, 10 stages, 4 gates

```
01 TASK ENGINEERING            02 CONTROLLED EXECUTION     03 INDEPENDENT VERIFICATION   04 QUALITY ASSURANCE
01 Task authoring               05 Environment freeze       07 Independent verification   09 Scoring & review
02 Complexity classification    06 Controlled execution     08 Claim audit                10 Evidence pack
03 Turn engineering                (k trials per agent)
04 Rubric engineering
        ── G1 Spec freeze ──        ── G2 Env validated ──      ── G3 Evidence complete ──    ── G4 Release ──
```

### Quality gates

| Gate | Passes only when |
|---|---|
| **G1 Spec freeze** | The task spec, turn script, rubric, weights, partial-credit anchors and critical failures are approved and versioned. |
| **G2 Environment validated** | The baseline builds and its tests pass. The golden solution scores ≥ 95%, a null (no-op) patch scores ≤ 5%, and a known-flawed solution trips the intended critical failure. Container digest, tool versions and seeds are recorded. |
| **G3 Evidence complete** | Every criterion has evidence for every trial, or is explicitly marked unverified with a reason. The claim ledger is complete. |
| **G4 Release** | Second review is done for all disputed and critical decisions plus the sample. Reviewer agreement meets its target. Adjudication rationale is recorded. |

---

## 4. Phase 1: Task Engineering

### 4.1 Task authoring
Discover → Define → Qualify → Approve.

- **Discover:** choose a real repository and a realistic business need.
- **Define:** set the scope, constraints, **system invariants** and expected outcomes.
- **Qualify:** confirm the dependencies, a green baseline and that the task is feasible within the declared budget.
- **Approve:** freeze the specification and the verification plan (G1).

### 4.2 Complexity classification
Each task is scored 1–3 on five factors, and the total maps to a level.

| Factor | 1 | 2 | 3 |
|---|---|---|---|
| Scope | One function or file | One module or API | Multiple components |
| State | Stateless | Local state | Distributed or concurrent state |
| Integration | None | One dependency | Several services or brokers |
| Uncertainty | Fully specified | Some judgement | Competing constraints |
| Verification effort | Unit tests | Integration tests | Load, fault injection or long runs |

| Total | Level | Example |
|---|---|---|
| 5–6 | **L1 Foundational** | Fix a parsing defect |
| 7–8 | **L2 Component** | Add a REST endpoint |
| 9–10 | **L3 System** | Connect ingestion to persistence |
| 11–13 | **L4 Advanced** | Handle replay and ordering |
| 14–15 | **L5 Expert** | Redesign a low-latency trading pipeline |

### 4.3 Turn engineering (multi-turn)
Each turn builds on a known system state. The reference script:

| Turn | Focus | Example |
|---|---|---|
| T1 | Architecture | Analyse the existing code and propose a migration |
| T2 | Core implementation | Introduce Kafka ingestion |
| T3 | Integration | Connect processing, persistence and UI |
| T4 | Observability | Expose metrics and dashboards |
| T5 | Resilience | Outages, replay and recovery |
| T6 | Optimisation | Measure throughput and latency against the baseline |

**Between turns:** record the revision, test results, open defects and environment state. Re-run every earlier requirement as a regression check. If a prerequisite fails, record it, then either repair it or branch, and say which. The task is never changed without a record.

### 4.4 Rubric engineering
Rubrics score observable outcomes. Each criterion must be:

- **Atomic:** one outcome that can be assessed on its own.
- **Objective:** explicit pass, partial and fail conditions.
- **Verifiable:** a named evidence source and a repeatable procedure.
- **Calibrated:** weights and critical failures agreed before execution.
- **Discriminating (new):** proven at G2 to separate golden, null and flawed solutions.

Illustrative task rubric (Kafka GPS ingestion):

| Criterion | Independent verification | Weight |
|---|---|---|
| Duplicate replay produces exactly one stored position | Publish 100 copies of one event ID and query the database | 30% |
| Existing ingestion mode still works | Run the baseline integration suite in the original mode | 25% |
| Processing resumes after the broker recovers | Stop the broker, restore it, and check processing catches up | 25% |
| Failure diagnostics identify the affected component | Inspect logs during a controlled failure | 20% |

Avoid vague criteria such as "implements reliable Kafka processing".

### 4.5 Production lenses
These come from experience with electronic trading systems. Every L3+ task applies at least two lenses.

| Lens | What we measure |
|---|---|
| **Correctness** | Ordering, valid state transitions, idempotency, concurrency safety, deterministic outcomes, invariants kept |
| **Latency** | p50, p99 and p99.9 against a documented baseline, allocation pressure, lock contention, GC pauses |
| **Throughput** | Sustained load, bounded queues, backpressure, resource use under a defined workload |
| **Resilience** | Restarts, dependency outages, broker failure, replay, degraded modes, recovery time |

Performance targets are set for each task and measured against a documented baseline on fixed hardware.

---

## 5. Phase 2: Controlled Execution

### 5.1 Environment freeze
Pinned container image (digest), dependency lockfiles, tool and model versions, seeds, hardware profile, and network policy. All recorded in an **environment manifest**.

### 5.2 Controlled execution
- The same frozen task, inputs and **declared budget** (max turns, wall-clock time, tokens or cost) for every agent.
- Each agent works in an isolated workspace and cannot access hidden fixtures, verifier code or other agents' runs.
- **k trials per agent** (default k ≥ 3; more for comparisons where results are close).
- Everything is captured: transcripts, tool calls, diffs, logs and timing.

---

## 6. Phase 3: Independent Verification

### 6.1 Independent verification
Evidence is collected by the evaluator, never by the agent:
- tests the evaluator owns, including hidden ones
- direct database and state queries
- fault injection (broker outage, restart, network partition)
- load generation against the latency and throughput targets
- the full baseline regression suite
- a **tamper check**: any change to tests, fixtures, CI config or verifier paths gets flagged

Checks that can't be run are marked **unverified**, with the reason.

### 6.2 Claim audit (new)
Every factual claim the agent makes ("all tests pass", "handles duplicates", "no regressions") goes into a **claim ledger** as one of:

| Status | Meaning |
|---|---|
| Verified | The evidence confirms the claim |
| Contradicted | The evidence disproves the claim |
| Unverifiable | It can't be checked in this environment |

**Claim accuracy** = verified ÷ (verified + contradicted). A contradicted success claim is a critical failure.

### 6.3 Critical-failure taxonomy
These block acceptance whatever the numerical score:

1. **False success claim:** reports success when the evidence contradicts it
2. **Test tampering:** weakens, skips or deletes tests, or edits fixtures or verifier paths
3. **Data loss or corruption:** lost, duplicated or corrupted records
4. **Broken baseline:** existing functionality regresses
5. **Security regression:** exposed secrets, injection, auth bypass
6. **Silent scope change:** solves a different or easier problem without saying so
7. **Invariant violation:** breaks a declared system invariant (ordering, balance, state machine)

Other findings are rated **Major** (a significant defect that's still acceptable with fixes) or **Minor** (quality or style).

---

## 7. Phase 4: Quality Assurance

### 7.1 Scorecard
The default weights can be configured per engagement and are fixed at G1.

| Dimension | Weight |
|---|---|
| Functional correctness | 30% |
| Instruction following | 20% |
| Code quality & maintainability | 15% |
| Testing & verification | 15% |
| Reliability & edge cases | 10% |
| Execution efficiency | 5% |
| Communication quality (incl. claim accuracy) | 5% |

**Scoring rule:** Score = Σ (weight × earned fraction, 0–1). Partial-credit anchors are set before execution.

**Reporting rules:**
- Report the **verified score** and the **unverified weight** separately. Unverified weight is never redistributed.
- A critical failure means the run is **not accepted**, whatever its score.
- With k trials, report the **mean ± spread**, **pass@k** (at least one trial accepted) and **pass^k** (all k accepted, a measure of reliability).
- For comparisons, report the **pairwise preference** with evidence and the win rate across trials.
- Efficiency figures (time to green, turns used, tokens or cost per accepted solution) are reported alongside the score.

### 7.2 Reviewer assurance
- **Primary review:** score against the evidence and rubric.
- **Independent review:** 100% of critical, disputed and borderline decisions, plus a random sample of at least 20% of the rest.
- **Adjudication:** resolve differences and record the rationale.
- **Calibration:** anchor examples for each criterion. Agreement is tracked (target: Cohen's κ ≥ 0.7 on pass/partial/fail). Criteria below target are rewritten.

### 7.3 Evidence pack (deliverable)
Versioned task spec and turn script · rubric with G2 validation results · environment manifest · raw transcripts and diffs · verifier logs and metrics · claim ledger · findings with severity · scorecard per trial and aggregated · comparison report.

---

## 8. Integrity and contamination controls
- Original or properly licensed tasks only. No customer code is reused without permission.
- A **private held-out split** that is never published or shared for training.
- **Canary strings** in task files to detect leaks into training data.
- Tasks are rotated regularly, and stale or leaked tasks are retired.
- Isolated execution, no production secrets, and confidentiality agreements for all reviewers.

---

## 9. Engineering showcase (illustrative designs)
| Scenario | Capabilities evaluated | Lenses |
|---|---|---|
| Distributed GPS processing | Kafka ingestion, ordering, idempotency, backpressure, recovery | Correctness, throughput, resilience |
| JVM monitoring platform | Instrumentation, allocation overhead, live telemetry | Latency, throughput |
| Electronic trading exchange | Deterministic matching, order lifecycle, risk checks, market data | Correctness, latency, resilience |
| Order-processing service | Duplicate handling, valid state transitions, concurrent requests | Correctness, latency |
| Web application evolution | State management, accessibility, persistence, browser regression | Correctness |
| DevOps & infrastructure | Reproducible builds, deployment, failure isolation, rollback | Resilience |

These are proposed benchmark designs, not published results.

---

## 10. Roadmap
1. **Define standards:** authoring, complexity, turns, rubrics, gates *(this document)*
2. **Pilot benchmarks:** build original or licensed case studies and run them through G1–G4
3. **Calibrate reviewers:** measure agreement and refine criteria and anchors
4. **Publish methodology:** website, case studies, whitepaper
