# Chartis — Topic 7: Ingest Image
## Full Topic Definition | Azure OpenAI GPT-4o Vision | Version 1.0 | March 2026

---

## Overview

Topic 7 allows users to upload a PNG, JPG, GIF, or WEBP image of an existing process diagram — whiteboard photos, scanned documents, Visio exports, screenshots — and have Chartis automatically convert it into a valid Mermaid `.mmd` file stored in the Chartis Diagram Library.

All image processing is performed by **Azure OpenAI GPT-4o Vision** deployed in the tenant's own Azure subscription, keeping all data inside the Microsoft 365 trust boundary.

---

## Trigger Conditions

| Input Type | Example |
|---|---|
| Teams file attachment | User uploads `billing-flow.png` in the Chartis Teams channel |
| SharePoint link | User pastes a link to an image stored in SharePoint |
| Inline image paste | User pastes an image directly into the Teams chat window |

**Supported formats:** PNG, JPG/JPEG, GIF, WEBP  
**Maximum image size:** 20 MB (Azure OpenAI limit)  
**Unsupported:** PDF, TIFF, SVG (advise user to convert first)

---

## Power Automate Flow: `IngestImage`

### Trigger
- Copilot Studio topic sends an HTTP action to the `IngestImage` Power Automate flow
- Payload includes: image binary (base64-encoded) or SharePoint file URL, requestor UPN, and inferred Process Area

### Steps

```
1. Receive image payload from Copilot Studio
2. If input is a SharePoint URL → use SharePoint connector to fetch the file as binary
3. Base64-encode the image binary
4. POST to Azure OpenAI GPT-4o Vision endpoint (see API call below)
5. Parse the JSON response into the Chartis Node Schema
6. Return the structured JSON to Copilot Studio for Mermaid rendering
```

### Azure OpenAI API Call

**Endpoint:**
```
POST https://{your-aoai-resource}.openai.azure.com/openai/deployments/gpt-4o/chat/completions?api-version=2024-02-15-preview
```

**Authentication:** Managed Identity (no API key stored in flow — use Azure AD token)

**Request body:**
```json
{
  "messages": [
    {
      "role": "system",
      "content": "You are a precise diagram analysis engine. Your only job is to extract process flow structure from images and return it as structured JSON. Never describe the image in prose. Return only valid JSON."
    },
    {
      "role": "user",
      "content": [
        {
          "type": "text",
          "text": "Analyze this process diagram image. Extract every node, decision point, swim lane, actor label, and directional edge. Return ONLY valid JSON matching this exact schema:\n{\n  \"diagramType\": \"flowchart|sequence|swimlane\",\n  \"orientation\": \"LR|TD\",\n  \"swimLanes\": [\"Actor1\", \"Actor2\"],\n  \"nodes\": [\n    { \"id\": \"A\", \"label\": \"Start\", \"shape\": \"rounded|diamond|rectangle|circle\", \"lane\": \"Actor1\" }\n  ],\n  \"edges\": [\n    { \"from\": \"A\", \"to\": \"B\", \"label\": \"optional edge label\" }\n  ],\n  \"ambiguousNodes\": [\"id of any node that was unclear\"]\n}"
        },
        {
          "type": "image_url",
          "image_url": {
            "url": "data:image/png;base64,{BASE64_IMAGE_DATA}",
            "detail": "high"
          }
        }
      ]
    }
  ],
  "max_tokens": 2000,
  "temperature": 0
}
```

> `temperature: 0` is mandatory — deterministic output only for diagram extraction.

---

## Chartis Node Schema

```json
{
  "diagramType": "flowchart",
  "orientation": "LR",
  "swimLanes": ["Requester", "Manager", "Finance"],
  "nodes": [
    { "id": "A", "label": "Submit PO Request", "shape": "rounded", "lane": "Requester" },
    { "id": "B", "label": "Approve?", "shape": "diamond", "lane": "Manager" },
    { "id": "C", "label": "Process Payment", "shape": "rectangle", "lane": "Finance" },
    { "id": "D", "label": "Reject & Notify", "shape": "rectangle", "lane": "Manager" },
    { "id": "E", "label": "End", "shape": "circle", "lane": "Finance" }
  ],
  "edges": [
    { "from": "A", "to": "B", "label": "" },
    { "from": "B", "to": "C", "label": "Yes" },
    { "from": "B", "to": "D", "label": "No" },
    { "from": "C", "to": "E", "label": "" }
  ],
  "ambiguousNodes": []
}
```

---

## Mermaid Rendering Logic

Chartis converts the JSON schema to Mermaid syntax using the following rules:

### Shape Mapping

| Schema `shape` | Mermaid syntax |
|---|---|
| `rounded` | `A([Label])` |
| `diamond` | `B{Label}` |
| `rectangle` | `C[Label]` |
| `circle` | `D((Label))` |
| `parallelogram` | `E[/Label/]` |

### Orientation Mapping

| `diagramType` + `orientation` | Mermaid header |
|---|---|
| `flowchart` + `LR` | `flowchart LR` |
| `flowchart` + `TD` | `flowchart TD` |
| `swimlane` | `flowchart LR` with `subgraph` blocks per lane |
| `sequence` | `sequenceDiagram` |

### Generated `.mmd` Example

```mermaid
%% Chartis Changelog
%% Owner: Jane Doe
%% Effective Date: 2026-03-26
%% Change Summary: Ingested from uploaded image — pending human review
%% Status: Draft
%% Process Area: Finance

flowchart LR
  subgraph Requester
    A([Submit PO Request])
  end
  subgraph Manager
    B{Approve?}
    D[Reject & Notify]
  end
  subgraph Finance
    C[Process Payment]
    E((End))
  end

  A --> B
  B -->|Yes| C
  B -->|No| D
  C --> E
```

---

## Copilot Studio Topic Flow (Conversation Design)

```
[User uploads image or pastes SharePoint link]
         ↓
[Chartis] "I can see you've shared an image. I'll analyze it and 
           convert it to a Mermaid diagram. This may take a moment..."
         ↓
[IngestImage Power Automate flow fires]
         ↓
         ├─ Success → [Render .mmd, show walkthrough, show confidence notes]
         │            Ask: "Does this look right? Shall I publish to [area]?"
         │            → Wait for confirmation → PublishDiagram flow
         │
         └─ Failure  → "I wasn't able to extract a process flow from that image.
                        This usually happens when the image is too low-resolution
                        or does not contain a recognizable process diagram.
                        Please try: (1) a higher-resolution image, or
                        (2) describe the process in text and I'll generate
                        the diagram for you."
```

---

## Confidence Scoring

If `ambiguousNodes` is non-empty in the GPT-4o response, Chartis must surface this to the user:

> ⚠️ **Review needed:** I was uncertain about the following nodes — please verify before publishing:
> - Node **B** — the label was partially obscured. I used *"Approve?"* as best guess.
> - Node **D** — the edge direction was unclear. I assumed flow from B → D.

This prevents silent errors entering the Diagram Library.

---

## Security & Compliance

| Concern | Mitigation |
|---|---|
| Image data leaving tenant | Azure OpenAI resource is tenant-owned; no data sent to OpenAI.com |
| Authentication | Managed Identity used for all Azure OpenAI calls — no secrets in flows |
| PII in images | User must not upload images containing personal data; standard M365 DLP policies apply |
| Image retention | Images processed in-memory only; not stored by the IngestImage flow |
| Audit trail | IngestImage flow logs requestor UPN, timestamp, and inferred process area to the Diagram Registry |

---

## Edge Cases

| Scenario | Chartis Behavior |
|---|---|
| Multi-page document image | Process only the first recognizable flow; flag if multiple distinct flows detected |
| Hand-drawn whiteboard photo | Attempt extraction; set `ambiguousNodes` for all nodes; confidence note mandatory |
| Existing `.mmd` diagram exported as image | Extract faithfully; note: *"This appears to be a Mermaid diagram screenshot — consider uploading the original `.mmd` source instead."* |
| Image contains text in non-English language | Extract structure faithfully; preserve original labels; note the language to the user |
| Blank or non-diagram image | Return error message; do not create a `.mmd` file |

---

## Testing Checklist

- [ ] PNG flowchart with clear labels → Clean `.mmd` output, zero ambiguous nodes
- [ ] JPG swimlane diagram → `subgraph` blocks generated correctly per lane
- [ ] Whiteboard photo (low contrast) → Ambiguous nodes flagged with confidence note
- [ ] Image with no flow structure → Correct error message returned
- [ ] Image > 20 MB → Pre-validation error before API call
- [ ] Unsupported file type (PDF) → Correct format error message
- [ ] Managed Identity auth to Azure OpenAI → No credentials in flow definition
- [ ] Published diagram appears in Diagram Registry with `Status: Draft`

---

*Chartis Agent · Topic 7: Ingest Image · Powered by Azure OpenAI GPT-4o Vision*
*"Capture any diagram. Anywhere. Convert it to source-controlled Mermaid in seconds."*
