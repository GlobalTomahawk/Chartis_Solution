# Chartis Diagram Standards — GitHub Copilot Instructions

These instructions apply to **all diagram authoring** in this repository.
Copilot must follow these rules whenever generating, editing, or scaffolding
any Mermaid diagram, regardless of file type (.md, .mmd, .html).

---

## 1. ALWAYS-ON RULES

- Every diagram MUST include a `%%` comment block at the top (see Section 4).
- Every diagram MUST declare `%%{init: ...}%%` config using the Chartis theme (see Section 3).
- Node labels MUST follow the Chartis naming convention (see Section 5).
- Never use Mermaid's default theme. Always use `theme: base` with Chartis `themeVariables`.
- Never leave a diagram without a title, author, and diagram type declared in the comment header.
- All edge/transition labels MUST use square-bracket guard notation: `-- [ condition ] -->`.
- Color-code nodes by semantic type using the Chartis node class system (see Section 2).
- Never use raw hex colors inline on nodes — always use a declared `classDef`.

---

## 2. NODE SEMANTIC CLASS SYSTEM

Apply these `classDef` classes to every node. Add this block to every diagram:

```
classDef success  fill:#1a3d2e,stroke:#2dd4a0,stroke-width:1.5px,color:#2dd4a0
classDef warning  fill:#3d2e0a,stroke:#f59e0b,stroke-width:1.5px,color:#f59e0b
classDef danger   fill:#3d0f0f,stroke:#ef4444,stroke-width:1.5px,color:#ef4444
classDef priority fill:#2a1f3d,stroke:#a78bfa,stroke-width:1.5px,color:#a78bfa
classDef info     fill:#0f2233,stroke:#38bdf8,stroke-width:1.5px,color:#38bdf8
classDef neutral  fill:#1a2b3d,stroke:#4a6680,stroke-width:1px,color:#8ba3be
classDef terminal fill:#0d1825,stroke:#334155,stroke-width:1px,color:#64748b
```

| Class      | Use When                                              | Color  |
|------------|-------------------------------------------------------|--------|
| `success`  | Normal path, happy path, confirmed state              | Green  |
| `warning`  | Degraded, waiting, retry, low-resource state          | Amber  |
| `danger`   | Abort, fault, error, final failure state              | Red    |
| `priority` | Escalation, STAT, urgent, override path               | Purple |
| `info`     | Entry points, intake, neutral processing state        | Blue   |
| `neutral`  | Default / unclassified state or process step          | Grey   |
| `terminal` | Final states, end nodes, out-of-service               | Muted  |

---

## 3. MERMAID INIT CONFIG (REQUIRED ON EVERY DIAGRAM)

Paste this `%%{init}%%` block at the top of **every** Mermaid diagram:

```
%%{init: {
  "theme": "base",
  "themeVariables": {
    "primaryColor":       "#152334",
    "primaryTextColor":   "#e8eef4",
    "primaryBorderColor": "#38bdf8",
    "lineColor":          "#4a6680",
    "secondaryColor":     "#0d1825",
    "tertiaryColor":      "#1a2b3d",
    "background":         "#0d1825",
    "mainBkg":            "#152334",
    "nodeBorder":         "#38bdf8",
    "clusterBkg":         "#111f2e",
    "titleColor":         "#e8eef4",
    "edgeLabelBackground":"#0d1825",
    "fontFamily":         "Fira Code, monospace",
    "fontSize":           "13px"
  }
}}%%
```

**Diagram-type-specific additions:**

For `stateDiagram-v2`, append inside themeVariables:
```
"transitionColor": "#4a6680"
```

For `flowchart`, append:
```
"clusterBorder": "#1a2b3d"
```

For `sequenceDiagram`, append:
```
"actorBkg":      "#152334",
"actorBorder":   "#38bdf8",
"activationBkg": "#1a2b3d",
"signalColor":   "#8ba3be",
"labelBoxBkgColor": "#0d1825"
```

---

## 4. REQUIRED COMMENT HEADER (EVERY DIAGRAM)

Every diagram file MUST start with this metadata block:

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
- Boolean conditions: `-- [ x = true ] -->`, `-- [ x = false ] -->`
- Event triggers: `-- [ event: name ] -->`
- Timeout conditions: `-- [ timeout: 30s ] -->`
- Always-true transitions: `-- [ always ] -->`

### Subgraph / Cluster Labels
- Format: `PHASE N · Title` for phased workflows
- Format: `SYSTEM: Name` for system boundaries
- Format: `ACTOR: Name` for swim lane actors

### File Naming
| Diagram Type    | File Convention                        | Example                        |
|-----------------|----------------------------------------|--------------------------------|
| State machine   | `[system]-state-[version].mmd`         | `medibot-state-v1.mmd`        |
| Process flow    | `[process]-flow-[version].mmd`         | `specimen-intake-flow-v1.mmd` |
| Sequence        | `[interaction]-seq-[version].mmd`      | `auth-handshake-seq-v1.mmd`   |
| Architecture    | `[system]-arch-[version].mmd`          | `platform-arch-v1.mmd`        |
| Swimlane        | `[process]-swimlane-[version].mmd`     | `approval-swimlane-v1.mmd`    |
| HTML render     | `[diagram-name]-rendered.html`         | `medibot-state-rendered.html` |

---

## 6. DIAGRAM TYPE — WHEN TO USE WHAT

| Diagram Type       | Use When                                                              |
|--------------------|-----------------------------------------------------------------------|
| `stateDiagram-v2`  | A system or object moves through discrete states with conditions      |
| `flowchart TD/LR`  | A process has steps, decisions, and branching paths                  |
| `sequenceDiagram`  | Two or more actors exchange messages or calls over time              |
| `C4Context`        | Showing system boundaries and external integrations at a high level  |
| `erDiagram`        | Data models, entity relationships, schema design                     |
| Swimlane           | Cross-functional process where responsibility matters (use flowchart + subgraphs) |

---

## 7. ANNOTATION RULES

- **Phase separators**: Use subgraphs to group phases — label them `PHASE N · Name`
- **Entry/Exit markers**: Mark initial states with a note comment `%% ENTRY` and final states with `%% EXIT`
- **Exception paths**: All error/abort paths MUST use `:::danger` class
- **Happy path**: The primary success path MUST be traceable from top to bottom without class changes
- **Cross-diagram references**: Use `%% REF: [filename]` comment to link related diagrams
- **Version notes**: Breaking changes to a diagram increment the version in the header comment

---

## 8. SWIMLANE CONVENTIONS (flowchart + subgraphs)

Use `flowchart LR` with nested subgraphs for swimlanes:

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

- Each actor/lane gets its own `subgraph`
- Lane labels use `ACTOR: Name` format
- Handoff edges between lanes use `-- [ handoff ] -->` label

---

## 9. PROHIBITED PATTERNS

Copilot must NEVER generate these patterns in Chartis diagrams:

- `%%{init: {"theme": "default"}}%%` — default theme is banned
- Inline style overrides on nodes: `A[label]:::style{color:red}` — use classDef only
- Unlabeled edges on decision branches — every fork must have a labeled condition
- Node IDs with spaces or hyphens: `my-node` or `my node` — use PascalCase
- Diagrams without the metadata comment header
- Subgraph labels without the `PHASE`, `SYSTEM`, or `ACTOR` prefix
- More than 3 levels of nested subgraphs
- Hardcoded font sizes or colors outside of the `%%{init}%%` block
