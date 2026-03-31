# Chartis Diagram Standards — GitHub Copilot Instructions
# Version: 2.0 — Microsoft Fluent / Azure Portal Theme

These instructions apply to **all diagram authoring** in this repository.
Copilot must follow these rules whenever generating, editing, or scaffolding
any Mermaid diagram, regardless of file type (.md, .mmd, .html).

---

## 1. ALWAYS-ON RULES

- Every diagram MUST include a `%%` comment block at the top (see Section 4).
- Every diagram MUST declare `%%{init: ...}%%` config using the Chartis Fluent theme (see Section 3).
- Node labels MUST follow the Chartis naming convention (see Section 5).
- Never use Mermaid's default theme. Always use `theme: base` with Chartis `themeVariables`.
- Never leave a diagram without a title, author, and diagram type declared in the comment header.
- All edge/transition labels MUST use square-bracket guard notation: `-- [ condition ] -->`.
- Color-code nodes by semantic type using the Chartis Fluent node class system (see Section 2).
- Never use raw hex colors inline on nodes — always use a declared `classDef`.

---

## 2. NODE SEMANTIC CLASS SYSTEM — FLUENT DESIGN

Apply these `classDef` classes to every node. Add this block to every diagram:

```
classDef success  fill:#dff6dd,stroke:#107c10,stroke-width:1.5px,color:#054b16
classDef warning  fill:#fff4ce,stroke:#c19c00,stroke-width:1.5px,color:#7a5c00
classDef danger   fill:#fde7e9,stroke:#d13438,stroke-width:1.5px,color:#a4262c
classDef priority fill:#f0ebff,stroke:#7160e8,stroke-width:1.5px,color:#4f3d9e
classDef info     fill:#deecf9,stroke:#0078d4,stroke-width:1.5px,color:#004578
classDef neutral  fill:#f3f2f1,stroke:#8a8886,stroke-width:1px,color:#323130
classDef terminal fill:#edebe9,stroke:#a19f9d,stroke-width:1px,color:#605e5c
```

| Class      | Fluent Color  | Use When                                              |
|------------|---------------|-------------------------------------------------------|
| `success`  | Fluent Green  | Normal path, happy path, confirmed state              |
| `warning`  | Fluent Yellow | Degraded, waiting, retry, low-resource state          |
| `danger`   | Fluent Red    | Abort, fault, error, final failure state              |
| `priority` | Fluent Purple | Escalation, STAT, urgent, override path               |
| `info`     | Fluent Blue   | Entry points, intake, neutral processing state        |
| `neutral`  | Fluent Grey   | Default / unclassified state or process step          |
| `terminal` | Fluent Warm Grey | Final states, end nodes, out-of-service            |

---

## 3. MERMAID INIT CONFIG — FLUENT THEME (REQUIRED ON EVERY DIAGRAM)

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

**Diagram-type-specific additions:**

For `stateDiagram-v2`, append inside themeVariables:
```
"transitionColor": "#8a8886"
```

For `sequenceDiagram`, append:
```
"actorBkg":         "#deecf9",
"actorBorder":      "#0078d4",
"activationBkg":    "#f0f6fd",
"signalColor":      "#323130",
"labelBoxBkgColor": "#f3f2f1"
```

For `flowchart`, no additions needed beyond the base block.

---

## 4. REQUIRED COMMENT HEADER (EVERY DIAGRAM)

```
%% ─────────────────────────────────────────────────────────────
%% CHARTIS DIAGRAM
%% Title:       [Human-readable title of the diagram]
%% Type:        [stateDiagram | flowchart | sequenceDiagram | swimlane | C4 | erDiagram]
%% Author:      [Name or team]
%% Date:        [YYYY-MM-DD]
%% Version:     [v1.0]
%% Description: [1-2 sentence description of what this diagram shows]
%% Related:     [Links or file references to related diagrams/docs]
%% ─────────────────────────────────────────────────────────────
```

---

## 5. NAMING CONVENTIONS

### Node IDs (internal identifiers)
- Use `PascalCase` for state/node IDs: `InitializeSystem`, `ValidateTask`
- No spaces, hyphens, or special characters in IDs
- IDs must be unique within the diagram
- Maximum 40 characters

### Node Labels (displayed text)
- Format: `STATE: LabelName` for state machine nodes
- Format: `STEP: LabelName` for process flow steps
- Format: `DECISION: LabelName` for decision/gateway nodes
- Format: `SYS: SystemName` for system/actor nodes in sequence diagrams
- Keep labels under 50 characters

### Edge / Transition Labels
- Always wrap conditions in square brackets: `-- [ condition ] -->`
- Boolean: `-- [ x = true ] -->`, `-- [ x = false ] -->`
- Event triggers: `-- [ event: name ] -->`
- Timeout: `-- [ timeout: 30s ] -->`
- Always-true: `-- [ always ] -->`
- Error path: `-- [ error: description ] -->`

### Subgraph / Cluster Labels
- Format: `PHASE N · Title` for phased workflows
- Format: `SYSTEM: Name` for system boundaries
- Format: `ACTOR: Name` for swim lane actors

### File Naming
| Diagram Type    | File Convention                        |
|-----------------|----------------------------------------|
| State machine   | `[system]-state-v[n].mmd`             |
| Process flow    | `[process]-flow-v[n].mmd`             |
| Sequence        | `[interaction]-seq-v[n].mmd`          |
| Architecture    | `[system]-arch-v[n].mmd`              |
| Swimlane        | `[process]-swimlane-v[n].mmd`         |
| HTML render     | `[diagram-name]-rendered-v[n].html`   |

---

## 6. DIAGRAM TYPE — WHEN TO USE WHAT

| Diagram Type       | Use When                                                              |
|--------------------|-----------------------------------------------------------------------|
| `stateDiagram-v2`  | A system or object moves through discrete states with conditions      |
| `flowchart TD/LR`  | A process has steps, decisions, and branching paths                  |
| `sequenceDiagram`  | Two or more actors exchange messages or calls over time              |
| `C4Context`        | Showing system boundaries and external integrations at a high level  |
| `erDiagram`        | Data models, entity relationships, schema design                     |
| Swimlane           | Cross-functional process where responsibility matters                |

---

## 7. ANNOTATION RULES

- **Phase separators**: Use subgraphs labeled `PHASE N · Name`
- **Entry/Exit markers**: `%% ENTRY` on initial states, `%% EXIT: normal` or `%% EXIT: error` on final states
- **Exception paths**: All error/abort paths MUST use `:::danger` class
- **Happy path**: Primary success path must be traceable top-to-bottom
- **Cross-diagram references**: Use `%% REF: [filename]` comment
- **Loop markers**: Use `%% LOOP: description`

---

## 8. SWIMLANE CONVENTIONS

```
flowchart LR
  subgraph ACTOR_A ["ACTOR: System A"]
    direction TB
    NodeA1 & NodeA2
  end
  subgraph ACTOR_B ["ACTOR: System B"]
    direction TB
    NodeB1 & NodeB2
  end
  NodeA1 -- [ handoff ] --> NodeB1
```

---

## 9. PROHIBITED PATTERNS

- `%%{init: {"theme": "default"}}%%` — default theme is banned
- Inline style overrides on nodes — use classDef only
- Unlabeled edges on decision branches
- Node IDs with spaces or hyphens
- Diagrams without the metadata comment header
- Subgraph labels without `PHASE`, `SYSTEM`, or `ACTOR` prefix
- More than 3 levels of nested subgraphs
- Hardcoded colors outside of the `%%{init}%%` block
- Dark backgrounds — all diagrams must render on light/white canvas
