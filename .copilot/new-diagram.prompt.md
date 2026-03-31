# Chartis — New Diagram Scaffold Prompt
**File:** `.copilot/new-diagram.prompt.md`
**Version:** 2.0 — Microsoft Fluent / Azure Portal Theme

---

## How to Use

In GitHub Copilot Chat, type:
```
@workspace /new-diagram
```
Or paste the prompt below, filling in the `[VARIABLES]` in the USER INPUT section.

---

## The Prompt

```
You are a diagram engineer working to the Chartis Diagram Standards (see .github/copilot-instructions.md).

Generate a complete, standards-compliant Mermaid diagram using the following inputs:

--- USER INPUT ---
Title:        [e.g. "Patient Intake State Machine"]
Diagram Type: [stateDiagram-v2 | flowchart TD | flowchart LR | sequenceDiagram | erDiagram | C4Context]
Author:       [your name or team]
Description:  [1-2 sentences describing what this diagram shows]
Content:      [describe the states/steps/actors/entities you want in the diagram]
--- END USER INPUT ---

Rules you must follow:
1. Start with the full Chartis metadata comment header (Title, Type, Author, Date, Version, Description, Related).
2. Include the full %%{init}%% Chartis Fluent theme block — light background (#ffffff), Fluent Blue primary (#0078d4), Segoe UI font.
3. Declare all seven classDef classes using Fluent Design tokens (success, warning, danger, priority, info, neutral, terminal).
4. Apply the correct semantic class to every node based on its meaning.
5. Label every edge using -- [ condition ] --> guard notation. Never leave an edge unlabeled.
6. Mark the entry state with a %% ENTRY comment and all final states with %% EXIT: normal or %% EXIT: error.
7. Use PascalCase for node IDs, and prefix labels with STATE:, STEP:, DECISION:, SYS:, or EXT: as appropriate.
8. If the diagram has phases or swim lanes, group them in subgraphs labeled PHASE N · Title or ACTOR: Name.
9. Suggest a Chartis-compliant filename for this diagram.
10. After the diagram, provide: (a) the happy path in plain English, (b) any exception paths, (c) all final/terminal states.

Output: Mermaid code block → filename suggestion → plain-English summary.
```

---

## Quick Variant Prompts

### Add a Phase to an Existing Diagram
```
Using Chartis Diagram Standards (Fluent theme), add a new phase to [filename].
New phase: [describe it]. Enters from: [state]. Exits to: [state or final].
Apply correct classDef classes. Label all new edges with -- [ condition ] --> notation.
Add a subgraph labeled PHASE N · Title for the new phase.
```

### Convert an Existing Diagram to Chartis Standards
```
Convert the Mermaid diagram in [filename] to Chartis Diagram Standards v2 (Fluent theme).
- Add the metadata comment header
- Replace the theme with the Chartis Fluent %%{init}%% block (white background, Fluent Blue, Segoe UI)
- Add all seven classDef classes using Fluent Design tokens
- Apply semantic classes to every node
- Reformat all edge labels to -- [ condition ] --> notation
- Rename any node IDs that don't follow PascalCase
- Suggest a Chartis-compliant filename
Do not change diagram logic or structure — formatting and styling only.
```

### Generate a Transition Table from a Diagram
```
Read the Mermaid diagram in [filename].
Generate a Markdown table: From State | Condition | To State | Notes.
Prefix conditions: ✅ success, ⚠️ warning, ❌ danger/abort, ⬆️ priority/escalation.
```

### Validate a Diagram Against Chartis Standards
```
Review the Mermaid diagram in [filename] against Chartis Diagram Standards v2
(see .github/copilot-instructions.md).

Check and report:
1. Metadata header — all fields present?
2. %%{init}%% — Fluent theme with white/light background?
3. classDef — all seven Fluent classes declared?
4. Node classes — every node has a semantic class applied?
5. Edge labels — all use -- [ condition ] --> notation?
6. Node IDs — all PascalCase?
7. Prohibited patterns — dark backgrounds, inline colors, unlabeled forks?
8. ENTRY / EXIT annotations — present on all entry and final states?

Format: checklist, ✅ pass or ❌ fail, with a specific fix recommendation for each failure.
```

---

## Copilot Chat Slash Command Setup (Optional)

Add to `.vscode/settings.json`:
```json
{
  "github.copilot.chat.experimental.customInstructions": true,
  "github.copilot.prompts": {
    "new-diagram": ".copilot/new-diagram.prompt.md"
  }
}
```
