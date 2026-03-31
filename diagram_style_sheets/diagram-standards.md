# Chartis Diagram Standards
**Version:** 1.0 | **Maintained by:** Chartis Engineering

This document is the human-readable companion to `.github/copilot-instructions.md`.
Use it to understand *why* each standard exists, not just *what* it is.

---

## Quick Reference

| I want to...                            | Go to...               |
|-----------------------------------------|------------------------|
| Start a new diagram from scratch        | Section 1 — Checklist  |
| Pick the right diagram type             | Section 2 — Type Guide |
| Name nodes, files, and edges correctly  | Section 3 — Naming     |
| Apply the correct color to a node       | Section 4 — Colors     |
| Configure Mermaid to look like Chartis  | Section 5 — Theme      |
| Write edge labels and annotations       | Section 6 — Annotation |
| See a full working example              | Section 7 — Examples   |

---

## Section 1 — New Diagram Checklist

Every new Chartis diagram must satisfy all of these before merging:

- [ ] Metadata comment header at the top (Title, Type, Author, Date, Version, Description)
- [ ] `%%{init}%%` Chartis theme config declared
- [ ] All `classDef` node classes declared (copy from Section 4)
- [ ] All nodes assigned a semantic class (`:::success`, `:::danger`, etc.)
- [ ] All edge labels use `-- [ condition ] -->` guard notation
- [ ] File named according to the Chartis file naming convention
- [ ] Entry state marked with `%% ENTRY` comment
- [ ] Final/exit states marked with `%% EXIT` comment
- [ ] If phased: subgraphs labeled `PHASE N · Title`
- [ ] No prohibited patterns (default theme, inline colors, unlabeled forks)

---

## Section 2 — Diagram Type Selection Guide

Think of each diagram type as a different lens on the same system.
The same hospital robot could be described from five different angles:

| Diagram Type        | The Question It Answers                          | Real Example                              |
|---------------------|--------------------------------------------------|-------------------------------------------|
| `stateDiagram-v2`   | What states can this thing be in?                | Robot lifecycle: Idle → Mission → Charging |
| `flowchart TD`      | What steps happen, in what order, with what decisions? | Specimen intake and validation process  |
| `flowchart LR` (swimlane) | Who is responsible for which steps?        | Hospital staff vs. robot vs. dispatch system |
| `sequenceDiagram`   | What messages are exchanged and when?            | Robot ↔ Dispatch ↔ Lab authentication flow |
| `C4Context`         | How does this system fit into the bigger picture? | MediBot in the hospital IT ecosystem      |
| `erDiagram`         | How is the data structured?                      | Specimen, Mission, AuditLog entities      |

**Rule of thumb:** If you're modeling *behavior over time*, use state or sequence.
If you're modeling *process steps*, use flowchart. If you're modeling *ownership*, use swimlane.

---

## Section 3 — Naming Conventions

### Why naming matters
Consistent naming means any engineer can read any diagram cold and immediately understand
what type of thing each node represents — no legend required.

### Node ID Rules (the internal name Mermaid uses)
```
✓  InitializeSystem       PascalCase, descriptive
✓  ValidateTask           Verb + Noun pattern for process steps
✓  DispatchReady          Adjective + Noun for state names
✗  initialize-system      No hyphens
✗  validate task          No spaces
✗  VS1                    No cryptic abbreviations
```

### Node Label Rules (what the user sees in the diagram)
```
State machine node:     STATE: Initialize
Process step:           STEP: Validate Task
Decision/gateway:       DECISION: Battery OK?
System/actor:           SYS: Dispatch System
External actor:         EXT: Hospital Staff
Data store:             DB: AuditLog
```

### Edge Label Rules
```
Guard condition:        -- [ all checks passed ] -->
Boolean true path:      -- [ valid = true ] -->
Boolean false path:     -- [ valid = false ] -->
Event trigger:          -- [ event: specimen_loaded ] -->
Timeout:                -- [ timeout: 30s ] -->
Always-fire:            -- [ always ] -->
Error path:             -- [ error: auth_failed ] -->
```

### File Naming
```
medibot-state-v1.mmd               State machine, version 1
specimen-intake-flow-v1.mmd        Process flow
auth-handshake-seq-v1.mmd          Sequence diagram
platform-arch-v1.mmd               Architecture
approval-swimlane-v1.mmd           Swimlane
medibot-state-rendered-v1.html     HTML render of a .mmd file
```

---

## Section 4 — Node Color & Class System

### The Seven Semantic Classes

Copy this `classDef` block into every diagram verbatim:

```mermaid
classDef success  fill:#1a3d2e,stroke:#2dd4a0,stroke-width:1.5px,color:#2dd4a0
classDef warning  fill:#3d2e0a,stroke:#f59e0b,stroke-width:1.5px,color:#f59e0b
classDef danger   fill:#3d0f0f,stroke:#ef4444,stroke-width:1.5px,color:#ef4444
classDef priority fill:#2a1f3d,stroke:#a78bfa,stroke-width:1.5px,color:#a78bfa
classDef info     fill:#0f2233,stroke:#38bdf8,stroke-width:1.5px,color:#38bdf8
classDef neutral  fill:#1a2b3d,stroke:#4a6680,stroke-width:1px,color:#8ba3be
classDef terminal fill:#0d1825,stroke:#334155,stroke-width:1px,color:#64748b
```

### When to Apply Each Class

| Class        | Color  | Apply to nodes that represent...                           |
|--------------|--------|------------------------------------------------------------|
| `:::success` | Green  | Confirmed states, happy path steps, successful outcomes    |
| `:::warning` | Amber  | Waiting, degraded, retrying, low-resource states           |
| `:::danger`  | Red    | Errors, aborts, faults, rejected states, final failures    |
| `:::priority`| Purple | Escalations, overrides, STAT/urgent paths                  |
| `:::info`    | Blue   | Entry points, intake nodes, neutral processing steps       |
| `:::neutral` | Grey   | Default steps with no special semantic meaning             |
| `:::terminal`| Muted  | End states, out-of-service, system offline                 |

### Usage in Mermaid
```
InitializeSystem[STATE: Initialize]:::info
AllSystemsNominal[STATE: Idle]:::success
CriticalFault[STATE: OutOfService]:::terminal
MissionAbort[STATE: MissionAbort]:::danger
STATFlag[STATE: STATProtocol]:::priority
LowBattery[STATE: LowBatteryDock]:::warning
```

---

## Section 5 — Chartis Mermaid Theme

### The init block (required on every diagram)

```
%%{init: {
  "theme": "base",
  "themeVariables": {
    "primaryColor":        "#152334",
    "primaryTextColor":    "#e8eef4",
    "primaryBorderColor":  "#38bdf8",
    "lineColor":           "#4a6680",
    "secondaryColor":      "#0d1825",
    "tertiaryColor":       "#1a2b3d",
    "background":          "#0d1825",
    "mainBkg":             "#152334",
    "nodeBorder":          "#38bdf8",
    "clusterBkg":          "#111f2e",
    "titleColor":          "#e8eef4",
    "edgeLabelBackground": "#0d1825",
    "fontFamily":          "Fira Code, monospace",
    "fontSize":            "13px"
  }
}}%%
```

### Per-Diagram-Type Additions

**State diagrams** — add to themeVariables:
```
"transitionColor": "#4a6680"
```

**Sequence diagrams** — add to themeVariables:
```
"actorBkg":         "#152334",
"actorBorder":      "#38bdf8",
"activationBkg":    "#1a2b3d",
"signalColor":      "#8ba3be",
"labelBoxBkgColor": "#0d1825"
```

**Flowcharts** — add to themeVariables:
```
"clusterBorder": "#1a2b3d"
```

### Why `theme: base`?
Mermaid's `base` theme is the only one that fully respects custom `themeVariables`.
All other themes (default, dark, forest, neutral) partially ignore overrides.
Always start from `base`.

---

## Section 6 — Annotation Rules

### Metadata Header (top of every diagram)
```
%% ─────────────────────────────────────────────────────────────
%% CHARTIS DIAGRAM
%% Title:       Specimen Runner — State Machine
%% Type:        stateDiagram-v2
%% Author:      Justin Mah
%% Date:        2025-01-15
%% Version:     v1.0
%% Description: Full lifecycle state machine for the MediBot autonomous
%%              specimen transport robot across 5 operational phases.
%% Related:     medibot-intake-flow-v1.mmd, medibot-arch-v1.mmd
%% ─────────────────────────────────────────────────────────────
```

### Structural Annotations
```
%% ENTRY                    — marks the initial/entry state
%% EXIT: normal             — marks a normal final state
%% EXIT: error              — marks an error/abort final state
%% PHASE N · Title          — subgraph label format
%% LOOP: describe the loop  — marks a repeating cycle
%% REF: filename.mmd        — cross-reference to related diagram
%% TODO: note               — unresolved design question
```

### Exception Path Rules
- Every error/abort branch MUST be visually traceable using `:::danger` nodes
- Every exception that *can* recover must show the recovery path back to a normal state
- Dead-end exception paths (no recovery) must end at a `:::terminal` node with `%% EXIT: error`

### Phase Grouping
```
subgraph PHASE1 ["PHASE 1 · Startup & Readiness"]
  direction TB
  ...nodes...
end
```

---

## Section 7 — Full Working Examples

### Example A — State Machine (stateDiagram-v2)

```mermaid
%% ─────────────────────────────────────────────────────────────
%% CHARTIS DIAGRAM
%% Title:       Simple Auth State Machine
%% Type:        stateDiagram-v2
%% Author:      Chartis Engineering
%% Date:        2025-01-15
%% Version:     v1.0
%% Description: Authentication lifecycle for the MediBot pickup flow.
%% ─────────────────────────────────────────────────────────────

%%{init: {
  "theme": "base",
  "themeVariables": {
    "primaryColor": "#152334", "primaryTextColor": "#e8eef4",
    "primaryBorderColor": "#38bdf8", "lineColor": "#4a6680",
    "background": "#0d1825", "mainBkg": "#152334",
    "fontFamily": "Fira Code, monospace", "fontSize": "13px",
    "transitionColor": "#4a6680"
  }
}}%%

stateDiagram-v2
  %% ENTRY
  [*] --> AwaitingCredentials

  AwaitingCredentials --> Authenticating   : [ badge scanned ]
  Authenticating      --> Verified         : [ credentials valid ]
  Authenticating      --> Rejected         : [ credentials failed ]
  Verified            --> [*]              : [ proceed to mission ]
  Rejected            --> AwaitingCredentials : [ retry ]
  Rejected            --> Locked           : [ max retries exceeded ]
  Locked              --> [*]              : [ alert sent ] %% EXIT: error
```

---

### Example B — Process Flow (flowchart TD)

```mermaid
%% ─────────────────────────────────────────────────────────────
%% CHARTIS DIAGRAM
%% Title:       Specimen Validation Flow
%% Type:        flowchart TD
%% Author:      Chartis Engineering
%% Date:        2025-01-15
%% Version:     v1.0
%% Description: Decision flow for validating specimen packaging before dispatch.
%% ─────────────────────────────────────────────────────────────

%%{init: {
  "theme": "base",
  "themeVariables": {
    "primaryColor": "#152334", "primaryTextColor": "#e8eef4",
    "primaryBorderColor": "#38bdf8", "lineColor": "#4a6680",
    "background": "#0d1825", "mainBkg": "#152334",
    "clusterBorder": "#1a2b3d",
    "fontFamily": "Fira Code, monospace", "fontSize": "13px"
  }
}}%%

flowchart TD
  classDef success  fill:#1a3d2e,stroke:#2dd4a0,stroke-width:1.5px,color:#2dd4a0
  classDef warning  fill:#3d2e0a,stroke:#f59e0b,stroke-width:1.5px,color:#f59e0b
  classDef danger   fill:#3d0f0f,stroke:#ef4444,stroke-width:1.5px,color:#ef4444
  classDef info     fill:#0f2233,stroke:#38bdf8,stroke-width:1.5px,color:#38bdf8
  classDef terminal fill:#0d1825,stroke:#334155,stroke-width:1px,color:#64748b

  %% ENTRY
  A[STEP: Receive Specimen]:::info
  B{DECISION: Packaging OK?}:::info
  C[STEP: Check Labeling]:::info
  D{DECISION: Labels Valid?}:::info
  E[STEP: Load into Compartment]:::success
  F[STEP: Reject — Return to Staff]:::danger
  G[STEP: Flag for Re-Label]:::warning

  A -- [ specimen received ] --> B
  B -- [ valid = true ]  --> C
  B -- [ valid = false ] --> F
  C -- [ valid = true ]  --> D
  C -- [ valid = false ] --> G
  D -- [ valid = true ]  --> E
  D -- [ valid = false ] --> F
  G -- [ corrected ] --> C
```

---

### Example C — Swimlane (flowchart LR + subgraphs)

```mermaid
%% ─────────────────────────────────────────────────────────────
%% CHARTIS DIAGRAM
%% Title:       Specimen Handoff — Swimlane
%% Type:        flowchart LR (swimlane)
%% Author:      Chartis Engineering
%% Date:        2025-01-15
%% Version:     v1.0
%% Description: Cross-functional flow showing who owns each step of specimen handoff.
%% ─────────────────────────────────────────────────────────────

%%{init: {
  "theme": "base",
  "themeVariables": {
    "primaryColor": "#152334", "primaryTextColor": "#e8eef4",
    "primaryBorderColor": "#38bdf8", "lineColor": "#4a6680",
    "background": "#0d1825", "mainBkg": "#152334",
    "clusterBorder": "#1a2b3d",
    "fontFamily": "Fira Code, monospace", "fontSize": "13px"
  }
}}%%

flowchart LR
  classDef success  fill:#1a3d2e,stroke:#2dd4a0,stroke-width:1.5px,color:#2dd4a0
  classDef info     fill:#0f2233,stroke:#38bdf8,stroke-width:1.5px,color:#38bdf8
  classDef warning  fill:#3d2e0a,stroke:#f59e0b,stroke-width:1.5px,color:#f59e0b
  classDef danger   fill:#3d0f0f,stroke:#ef4444,stroke-width:1.5px,color:#ef4444

  subgraph LANE_STAFF ["ACTOR: Hospital Staff"]
    direction TB
    ScanSpecimen[STEP: Scan Specimen]:::info
    ConfirmHandoff[STEP: Confirm Receipt]:::success
  end

  subgraph LANE_ROBOT ["ACTOR: MediBot"]
    direction TB
    LoadCompartment[STEP: Load Compartment]:::info
    Navigate[STEP: Navigate to Destination]:::success
    ReleaseSpecimen[STEP: Release Specimen]:::success
  end

  subgraph LANE_SYSTEM ["SYS: Dispatch System"]
    direction TB
    AssignMission[STEP: Assign Mission]:::info
    LogDelivery[STEP: Log Delivery]:::success
  end

  ScanSpecimen    -- [ handoff ]          --> LoadCompartment
  AssignMission   -- [ mission assigned ] --> Navigate
  Navigate        -- [ arrived ]          --> ReleaseSpecimen
  ReleaseSpecimen -- [ handoff ]          --> ConfirmHandoff
  ConfirmHandoff  -- [ confirmed ]        --> LogDelivery
```

---

### Example D — Sequence Diagram

```mermaid
%% ─────────────────────────────────────────────────────────────
%% CHARTIS DIAGRAM
%% Title:       Robot ↔ Dispatch Auth Sequence
%% Type:        sequenceDiagram
%% Author:      Chartis Engineering
%% Date:        2025-01-15
%% Version:     v1.0
%% Description: Message exchange between MediBot, Dispatch, and Staff during mission auth.
%% ─────────────────────────────────────────────────────────────

%%{init: {
  "theme": "base",
  "themeVariables": {
    "primaryColor": "#152334", "primaryTextColor": "#e8eef4",
    "primaryBorderColor": "#38bdf8", "lineColor": "#4a6680",
    "background": "#0d1825", "mainBkg": "#152334",
    "actorBkg": "#152334", "actorBorder": "#38bdf8",
    "activationBkg": "#1a2b3d", "signalColor": "#8ba3be",
    "labelBoxBkgColor": "#0d1825",
    "fontFamily": "Fira Code, monospace", "fontSize": "13px"
  }
}}%%

sequenceDiagram
  participant Staff  as SYS: Hospital Staff
  participant Robot  as SYS: MediBot
  participant Dispatch as SYS: Dispatch System

  Staff    ->> Robot    : [ event: badge_scan ] present credentials
  Robot    ->> Dispatch : [ event: auth_request ] validate badge ID
  Dispatch -->> Robot   : [ response: valid ] auth confirmed
  Robot    ->> Staff    : [ event: compartment_open ] unlock compartment
  Staff    ->> Robot    : [ event: specimen_loaded ] place specimen
  Robot    ->> Dispatch : [ event: mission_start ] CoC initiated
  Dispatch -->> Robot   : [ response: ack ] mission logged
```

---

## Appendix — Design Token Reference

These are the raw CSS/color values behind the Chartis diagram theme.
Use them when rendering Mermaid in HTML or applying styles programmatically.

| Token Name          | Value     | Used For                              |
|---------------------|-----------|---------------------------------------|
| `--bg-base`         | `#0d1825` | Page/canvas background                |
| `--bg-surface`      | `#111f2e` | Panel and section backgrounds         |
| `--bg-card`         | `#152334` | Node fill (default/info)              |
| `--bg-raised`       | `#1a2b3d` | Hover states, active clusters         |
| `--text-primary`    | `#e8eef4` | Primary text                          |
| `--text-secondary`  | `#8ba3be` | Subtitles, descriptions               |
| `--text-muted`      | `#4a6680` | Labels, metadata                      |
| `--c-success`       | `#2dd4a0` | Success/normal state stroke + text    |
| `--c-warning`       | `#f59e0b` | Warning/degraded state                |
| `--c-danger`        | `#ef4444` | Error/abort/fault state               |
| `--c-priority`      | `#a78bfa` | STAT/escalation/override              |
| `--c-info`          | `#38bdf8` | Entry/intake/info state               |
| `--c-neutral`       | `#4a6680` | Default unclassified nodes            |
| `--c-terminal`      | `#64748b` | End/offline/out-of-service nodes      |
| `--font-mono`       | `Fira Code, monospace` | All diagram text          |
