# Adaptive Card: Diagram Notification & Approval

## Usage in Power Automate

In your Power Automate flow, use the **"Post Adaptive Card and wait for a response"** Teams action.

Paste the JSON from `diagram-notification.json` into the card body.

## Template Variables to Replace

| Variable | Source in Power Automate | Example |
|---|---|---|
| `{{DiagramName}}` | SharePoint file name (strip `.mmd`) | `P2P Billing Flow` |
| `{{ProcessArea}}` | SharePoint metadata column | `Finance` |
| `{{OwnerName}}` | SharePoint Owner column | `Sarah Chen` |
| `{{EffectiveDate}}` | SharePoint Effective Date column | `2026-01-15` |
| `{{VersionNumber}}` | SharePoint version number | `v3` |
| `{{ChangeSummary}}` | Parsed from `%% Change Summary:` header | `Added 3-way match step` |
| `{{StatusBadge}}` | SharePoint Status column | `Pending Approval` |
| `{{StatusColor}}` | Derived: Approved=Good, Draft=Warning, Archived=Default | `Warning` |
| `{{HasPreviousVersion}}` | `true` if version > 1 | `true` |
| `{{PreviousVersion}}` | SharePoint previous version number | `v2` |
| `{{PreviousChangeDate}}` | Previous version modified date | `2025-12-01` |
| `{{SubmittedBy}}` | Trigger user display name | `Marcus Webb` |
| `{{SubmittedOn}}` | Trigger timestamp (formatted) | `13 March 2026` |
| `{{DiagramHtmlUrl}}` | SharePoint HTML file URL | `https://[tenant].sharepoint.com/...` |
| `{{DiagramSharePointUrl}}` | SharePoint .mmd file URL | `https://[tenant].sharepoint.com/...` |
| `{{DiagramId}}` | SharePoint file unique ID | `abc123` |
| `{{ReviewerEmail}}` | Owner email for approval routing | `sarah.chen@company.com` |
| `{{ReviewerName}}` | Owner display name | `Sarah Chen` |
| `{{PowerAutomateWebhookUrl}}` | Your Power Automate HTTP trigger URL | `https://prod-xx.westus.logic.azure.com/...` |

## Power Automate Flow Structure

```
Trigger: When a file is created or modified (SharePoint — Diagram Library)
  ↓
Action: Get file properties (to read metadata columns)
  ↓
Action: Parse %% Changelog header from file content
  ↓
Action: Post Adaptive Card in Teams channel (diagram-notification.json)
  ↓
Action: Wait for approval response (Action.Http posts to webhook)
  ↓
Condition: decision == "Approve"
  ├─ Yes → Update SharePoint Status column to "Approved"
  │        → Post confirmation card to Teams channel
  └─ No  → Update SharePoint Status column to "Draft"
           → Post rejection card with comments to submitter's Teams channel
```
