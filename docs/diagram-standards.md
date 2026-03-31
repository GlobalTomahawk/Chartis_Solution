# Chartis Diagram Standards
**Version:** 2.0 — Microsoft Fluent / Azure Portal Theme
**Maintained by:** Chartis Engineering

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

- [ ] Metadata comment header (Title, Type, Author, Date, Version, Description)
- [ ] `%%{init}%%` Chartis Fluent theme config declared
- [ ] All `classDef` node classes declared (copy from Section 4)
- [ ] All nodes assigned a semantic class (`:::success`, `:::danger`, etc.)
- [ ] All edge labels use `-- [ condition ] -->` guard notation
- [ ] File named according to Chartis file naming convention
- [ ] Entry state marked with `%% ENTRY` comment
- [ ] Final/exit states marked with `%% EXIT: normal` or `%% EXIT: error`
- [ ] If phased: subgraphs labeled `PHASE N · Title`
- [ ] No prohibited patterns (default theme, dark backgrounds, inline colors, unlabeled forks)

---

## Section 2 — Diagram Type Selection Guide

| Diagram Type              | The Question It Answers                               |
|---------------------------|-------------------------------------------------------|
| `stateDiagram-v2`         | What states can this system be in?                    |
| `flowchart TD`            | What steps happen, in what order, with what decisions?|
| `flowchart LR` (swimlane) | Who is responsible for which steps?                   |
| `sequenceDiagram`         | What messages are exchanged between actors, and when? |
| `C4Context`               | How does this system fit into the bigger picture?     |
| `erDiagram`               | How is the data structured?                           |

**Rule of thumb:** Behavior over time → state or sequence. Process steps → flowchart. Ownership → swimlane.

---

## Section 3 — Naming Conventions

### Node IDs
```
✓  InitializeSystem       PascalCase, descriptive
✓  ValidateTask           Verb + Noun for process steps
✓  DispatchReady          Adjective + Noun for states
✗  initialize-system      No hyphens
✗  validate task          No spaces
✗  VS1                    No cryptic abbreviations
```

### Node Labels
```
State machine node:    STATE: Initialize
Process step:          STEP: Validate Task
Decision/gateway:      DECISION: Battery OK?
System/actor:          SYS: Dispatch System
External actor:        EXT: Hospital Staff
Data store:            DB: AuditLog
```

### Edge Labels
```
Guard condition:       -- [ all checks passed ] -->
Boolean true:          -- [ valid = true ] -->
Boolean false:         -- [ valid = false ] -->
Event trigger:         -- [ event: specimen_loaded ] -->
Timeout:               -- [ timeout: 30s ] -->
Always-fire:           -- [ always ] -->
Error path:            -- [ error: auth_failed ] -->
```

### File Naming
```
medibot-state-v1.mmd               State machine
specimen-intake-flow-v1.mmd        Process flow
auth-handshake-seq-v1.mmd          Sequence diagram
platform-arch-v1.mmd               Architecture
approval-swimlane-v1.mmd           Swimlane
medibot-state-rendered-v1.html     HTML render
```

---

## Section 4 — Node Color & Class System (Fluent Design)

### The Seven Semantic Classes

Copy this `classDef` block into every diagram verbatim:

```
classDef success  fill:#dff6dd,stroke:#107c10,stroke-width:1.5px,color:#054b16
classDef warning  fill:#fff4ce,stroke:#c19c00,stroke-width:1.5px,color:#7a5c00
classDef danger   fill:#fde7e9,stroke:#d13438,stroke-width:1.5px,color:#a4262c
classDef priority fill:#f0ebff,stroke:#7160e8,stroke-width:1.5px,color:#4f3d9e
classDef info     fill:#deecf9,stroke:#0078d4,stroke-width:1.5px,color:#004578
classDef neutral  fill:#f3f2f1,stroke:#8a8886,stroke-width:1px,color:#323130
classDef terminal fill:#edebe9,stroke:#a19f9d,stroke-width:1px,color:#605e5c
```

### When to Apply Each Class

| Class        | Fluent Color   | Fill      | Border    | Apply When...                                       |
|--------------|----------------|-----------|-----------|-----------------------------------------------------|
| `:::success` | Fluent Green   | `#dff6dd` | `#107c10` | Confirmed, happy path, successful outcome           |
| `:::warning` | Fluent Yellow  | `#fff4ce` | `#c19c00` | Waiting, degraded, retrying, low-resource           |
| `:::danger`  | Fluent Red     | `#fde7e9` | `#d13438` | Error, abort, fault, rejection, final failure       |
| `:::priority`| Fluent Purple  | `#f0ebff` | `#7160e8` | Escalation, override, STAT, urgent path             |
| `:::info`    | Fluent Blue    | `#deecf9` | `#0078d4` | Entry points, intake nodes, neutral processing      |
| `:::neutral` | Fluent Grey    | `#f3f2f1` | `#8a8886` | Default steps with no special semantic meaning      |
| `:::terminal`| Fluent Warm Grey | `#edebe9` | `#a19f9d` | End states, system offline, final terminal nodes  |

---

## Section 5 — Chartis Mermaid Theme (Fluent)

### Base init block — required on every diagram

```
%%{init: {
  "theme": "base",
  "themeVariables": {
    "primaryColor":        "#deecf9",
    "primaryTextColor":    "#201f1e",
    "primaryBorderColor":  "#0078d4",
    "lineColor":           "#8a8886",
    "secondaryColor":      "#f3f2f1",
    "tertiaryColor":       "#edebe9",
    "background":          "#ffffff",
    "mainBkg":             "#deecf9",
    "nodeBorder":          "#0078d4",
    "clusterBkg":          "#f3f2f1",
    "clusterBorder":       "#c8c6c4",
    "titleColor":          "#201f1e",
    "edgeLabelBackground": "#ffffff",
    "fontFamily":          "Segoe UI, system-ui, sans-serif",
    "fontSize":            "13px"
  }
}}%%
```

### Per-type additions

**stateDiagram-v2:**
```
"transitionColor": "#8a8886"
```

**sequenceDiagram:**
```
"actorBkg":         "#deecf9",
"actorBorder":      "#0078d4",
"activationBkg":    "#f0f6fd",
"signalColor":      "#323130",
"labelBoxBkgColor": "#f3f2f1"
```

### Why `theme: base`?
Mermaid's `base` theme is the only one that fully respects custom `themeVariables`.
Always start from `base` — never `default`, `dark`, `forest`, or `neutral`.

---

## Section 6 — Annotation Rules

### Metadata Header
```
%% ─────────────────────────────────────────────────────────────
%% CHARTIS DIAGRAM
%% Title:       Patient Intake State Machine
%% Type:        stateDiagram-v2
%% Author:      Justin Mah
%% Date:        2025-01-15
%% Version:     v1.0
%% Description: Full lifecycle state machine for patient intake
%%              across 3 operational phases.
%% Related:     intake-flow-v1.mmd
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

---

## Section 7 — Full Working Examples

### Example A — State Machine

```mermaid
%% ─────────────────────────────────────────────────────────────
%% CHARTIS DIAGRAM
%% Title:       Auth State Machine
%% Type:        stateDiagram-v2
%% Author:      Chartis Engineering
%% Date:        2025-01-15
%% Version:     v1.0
%% Description: Authentication lifecycle for pickup flow.
%% ─────────────────────────────────────────────────────────────
%%{init: {
  "theme": "base",
  "themeVariables": {
    "primaryColor": "#deecf9", "primaryTextColor": "#201f1e",
    "primaryBorderColor": "#0078d4", "lineColor": "#8a8886",
    "background": "#ffffff", "mainBkg": "#deecf9",
    "fontFamily": "Segoe UI, system-ui, sans-serif", "fontSize": "13px",
    "transitionColor": "#8a8886"
  }
}}%%
stateDiagram-v2
  %% ENTRY
  [*] --> AwaitingCredentials
  AwaitingCredentials --> Authenticating   : [ badge scanned ]
  Authenticating      --> Verified         : [ credentials valid ]
  Authenticating      --> Rejected         : [ credentials failed ]
  Verified            --> [*]              : [ proceed ] %% EXIT: normal
  Rejected            --> AwaitingCredentials : [ retry ]
  Rejected            --> Locked           : [ max retries exceeded ]
  Locked              --> [*]              : [ alert sent ] %% EXIT: error
```

---

### Example B — Process Flow

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "primaryColor": "#deecf9", "primaryTextColor": "#201f1e",
    "primaryBorderColor": "#0078d4", "lineColor": "#8a8886",
    "background": "#ffffff", "clusterBorder": "#c8c6c4",
    "fontFamily": "Segoe UI, system-ui, sans-serif", "fontSize": "13px"
  }
}}%%
flowchart TD
  classDef success  fill:#dff6dd,stroke:#107c10,stroke-width:1.5px,color:#054b16
  classDef warning  fill:#fff4ce,stroke:#c19c00,stroke-width:1.5px,color:#7a5c00
  classDef danger   fill:#fde7e9,stroke:#d13438,stroke-width:1.5px,color:#a4262c
  classDef info     fill:#deecf9,stroke:#0078d4,stroke-width:1.5px,color:#004578
  classDef neutral  fill:#f3f2f1,stroke:#8a8886,stroke-width:1px,color:#323130

  A[STEP: Receive Specimen]:::info
  B{DECISION: Packaging OK?}:::neutral
  C[STEP: Check Labeling]:::info
  D[STEP: Load Compartment]:::success
  E[STEP: Reject — Return to Staff]:::danger
  F[STEP: Flag for Re-Label]:::warning

  A -- [ specimen received ] --> B
  B -- [ valid = true ]      --> C
  B -- [ valid = false ]     --> E
  C -- [ labels OK ]         --> D
  C -- [ labels fail ]       --> F
  F -- [ corrected ]         --> C
```

---

### Example C — Swimlane

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "primaryColor": "#deecf9", "primaryTextColor": "#201f1e",
    "primaryBorderColor": "#0078d4", "lineColor": "#8a8886",
    "background": "#ffffff", "clusterBorder": "#c8c6c4",
    "fontFamily": "Segoe UI, system-ui, sans-serif", "fontSize": "13px"
  }
}}%%
flowchart LR
  classDef success fill:#dff6dd,stroke:#107c10,stroke-width:1.5px,color:#054b16
  classDef info    fill:#deecf9,stroke:#0078d4,stroke-width:1.5px,color:#004578

  subgraph LANE_STAFF ["ACTOR: Hospital Staff"]
    direction TB
    ScanSpecimen[STEP: Scan Specimen]:::info
    ConfirmHandoff[STEP: Confirm Receipt]:::success
  end
  subgraph LANE_ROBOT ["ACTOR: MediBot"]
    direction TB
    LoadCompartment[STEP: Load Compartment]:::info
    Navigate[STEP: Navigate]:::success
    ReleaseSpecimen[STEP: Release Specimen]:::success
  end
  subgraph LANE_SYSTEM ["SYS: Dispatch"]
    direction TB
    AssignMission[STEP: Assign Mission]:::info
    LogDelivery[STEP: Log Delivery]:::success
  end
  ScanSpecimen    -- [ handoff ]     --> LoadCompartment
  AssignMission   -- [ assigned ]    --> Navigate
  Navigate        -- [ arrived ]     --> ReleaseSpecimen
  ReleaseSpecimen -- [ handoff ]     --> ConfirmHandoff
  ConfirmHandoff  -- [ confirmed ]   --> LogDelivery
```

---

### Example D — Sequence Diagram

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "primaryColor": "#deecf9", "primaryTextColor": "#201f1e",
    "primaryBorderColor": "#0078d4", "lineColor": "#8a8886",
    "background": "#ffffff",
    "actorBkg": "#deecf9", "actorBorder": "#0078d4",
    "activationBkg": "#f0f6fd", "signalColor": "#323130",
    "labelBoxBkgColor": "#f3f2f1",
    "fontFamily": "Segoe UI, system-ui, sans-serif", "fontSize": "13px"
  }
}}%%
sequenceDiagram
  participant Staff    as EXT: Hospital Staff
  participant Robot    as SYS: MediBot
  participant Dispatch as SYS: Dispatch System
  Staff    ->> Robot    : [ event: badge_scan ] present credentials
  Robot    ->> Dispatch : [ event: auth_request ] validate badge
  Dispatch -->> Robot   : [ response: valid ] auth confirmed
  Robot    ->> Staff    : [ event: compartment_open ] unlock
  Staff    ->> Robot    : [ event: specimen_loaded ] load specimen
  Robot    ->> Dispatch : [ event: mission_start ] CoC initiated
  Dispatch -->> Robot   : [ response: ack ] mission logged
```

---

## Appendix — Fluent Design Token Reference

| Token               | Value     | Fluent Name         | Used For                        |
|---------------------|-----------|---------------------|---------------------------------|
| `--c-success`       | `#107c10` | Fluent Green        | Success stroke                  |
| `--c-success-bg`    | `#dff6dd` | Fluent Green Light  | Success fill                    |
| `--c-warning`       | `#c19c00` | Fluent Yellow       | Warning stroke                  |
| `--c-warning-bg`    | `#fff4ce` | Fluent Yellow Light | Warning fill                    |
| `--c-danger`        | `#d13438` | Fluent Red          | Danger stroke                   |
| `--c-danger-bg`     | `#fde7e9` | Fluent Red Light    | Danger fill                     |
| `--c-priority`      | `#7160e8` | Fluent Purple       | Priority/escalation stroke      |
| `--c-priority-bg`   | `#f0ebff` | Fluent Purple Light | Priority fill                   |
| `--c-info`          | `#0078d4` | Fluent Blue         | Info/entry stroke, links        |
| `--c-info-bg`       | `#deecf9` | Fluent Blue Light   | Info fill, page accents         |
| `--bg-page`         | `#ffffff` | White               | Page / canvas background        |
| `--bg-surface`      | `#f3f2f1` | Fluent Grey 20      | Panels, clusters, sections      |
| `--bg-card`         | `#edebe9` | Fluent Grey 30      | Cards, raised surfaces          |
| `--text-primary`    | `#201f1e` | Fluent Black        | Primary body text               |
| `--text-secondary`  | `#323130` | Fluent Grey 160     | Secondary text                  |
| `--text-muted`      | `#8a8886` | Fluent Grey 90      | Labels, metadata, placeholders  |
| `--border-default`  | `#c8c6c4` | Fluent Grey 50      | Default borders                 |
| `--font-primary`    | `Segoe UI, system-ui` | Fluent Font | All diagram text           |
