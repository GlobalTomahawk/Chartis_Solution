# Chartis — New Diagram Scaffold Prompt
**File:** `.copilot/new-diagram.prompt.md`
**Usage:** Invoke this prompt in GitHub Copilot Chat to scaffold any new Chartis-standard diagram.

---

## How to Use

In GitHub Copilot Chat, type:

```
@workspace /new-diagram
```

Or paste the prompt below directly, filling in the `[VARIABLES]` in the USER INPUT section.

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
2. Include the full %%{init}%%  Chartis theme block with theme: base and all themeVariables.
3. Declare all seven classDef node classes (success, warning, danger, priority, info, neutral, terminal).
4. Apply the correct semantic class to every node based on its meaning.
5. Label every edge using -- [ condition ] --> guard notation. Never leave an edge unlabeled.
6. Mark the entry state with a %% ENTRY comment and all final states with %% EXIT comments.
7. Use PascalCase for node IDs, and prefix labels with STATE:, STEP:, DECISION:, SYS:, or EXT: as appropriate.
8. If the diagram has phases or swim lanes, group them in subgraphs labeled PHASE N · Title or ACTOR: Name.
9. Suggest a Chartis-compliant filename for this diagram.
10. After the diagram, provide a brief plain-English summary of: (a) the happy path, (b) any exception paths, (c) all final/terminal states.

Output the Mermaid code block first, then the filename suggestion, then the plain-English summary.
```

---

## Quick Variant Prompts

### Variant: Add a Phase to an Existing Diagram
```
Using Chartis Diagram Standards, add a new phase to the diagram in [filename].
The new phase is: [describe the phase].
It enters from: [state/node name].
It exits to: [state/node name or "final state"].
Apply the correct classDef classes. Label all new edges. Add a subgraph for the new phase.
```

### Variant: Convert an Existing Diagram to Chartis Standards
```
Convert the Mermaid diagram in [filename] to Chartis Diagram Standards.
- Add the metadata comment header
- Replace the theme with the Chartis %%{init}%% block
- Add all seven classDef classes
- Apply semantic classes to every node based on its meaning
- Reformat all edge labels to use -- [ condition ] --> notation
- Rename any node IDs that don't follow PascalCase
- Suggest a Chartis-compliant filename
Do not change the diagram's logic or structure, only its formatting and styling.
```

### Variant: Generate a Transition Table from a Diagram
```
Read the Mermaid diagram in [filename].
Generate a Markdown table with columns: From State | Condition | To State | Notes.
Extract every transition from the diagram. 
Color-code the Condition column in your response: 
  use "✅" prefix for success conditions,
  "⚠️" for warning conditions, 
  "❌" for danger/abort conditions,
  "⬆️" for priority/escalation conditions.
```

### Variant: Validate a Diagram Against Chartis Standards
```
Review the Mermaid diagram in [filename] against Chartis Diagram Standards 
(see .github/copilot-instructions.md).

Report:
1. Missing or incomplete metadata header fields
2. Missing or incorrect %%{init}%% theme config
3. Nodes without a semantic classDef class applied
4. Edges missing guard-condition labels
5. Node IDs that violate PascalCase naming
6. Prohibited patterns (default theme, inline colors, unlabeled forks)
7. Missing %% ENTRY / %% EXIT annotations

Format output as a checklist. Mark each item ✅ (pass) or ❌ (fail) with a specific fix recommendation.
```

---

## Copilot Chat Slash Command Setup (Optional)

To register `/new-diagram` as a slash command in your repo, add to `.vscode/settings.json`:

```json
{
  "github.copilot.chat.experimental.customInstructions": true,
  "github.copilot.prompts": {
    "new-diagram": ".copilot/new-diagram.prompt.md"
  }
}
```
