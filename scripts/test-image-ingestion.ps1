<#
.SYNOPSIS
    Test script: Convert a diagram image to a Mermaid .mmd file using Azure OpenAI GPT-4o Vision.

.DESCRIPTION
    Mirrors the logic of the Chartis IngestImage Power Automate flow so you can test
    image-to-Mermaid conversion locally before deploying to Copilot Studio.

    Authentication uses an Azure AD access token obtained via the Az PowerShell module
    (Managed Identity compatible). No API keys are stored or required.

.PARAMETER ImagePath
    Full path to the input image file (PNG, JPG, GIF, or WEBP).

.PARAMETER AoaiResourceName
    Your Azure OpenAI resource name (e.g. "my-aoai-resource").
    The endpoint will be: https://{AoaiResourceName}.openai.azure.com/

.PARAMETER DeploymentName
    The GPT-4o deployment name in your Azure OpenAI resource (e.g. "gpt-4o").

.PARAMETER OutputDir
    Directory where the generated .mmd file will be saved. Defaults to ../diagrams/

.PARAMETER ProcessArea
    Optional process area label written into the Changelog header (e.g. "Finance").

.PARAMETER Owner
    The diagram owner written into the Changelog header.

.EXAMPLE
    .\test-image-ingestion.ps1 `
        -ImagePath "C:\diagrams\billing-whiteboard.png" `
        -AoaiResourceName "contoso-aoai" `
        -DeploymentName "gpt-4o" `
        -ProcessArea "Finance" `
        -Owner "Jane Doe"
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [ValidateScript({ Test-Path $_ -PathType Leaf })]
    [string] $ImagePath,

    [Parameter(Mandatory)]
    [string] $AoaiResourceName,

    [Parameter(Mandatory)]
    [string] $DeploymentName,

    [string] $OutputDir = (Join-Path $PSScriptRoot "..\diagrams"),

    [string] $ProcessArea = "General",

    [string] $Owner = $env:USERNAME
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

#region ── Constants ──────────────────────────────────────────────────────────
$MAX_IMAGE_BYTES    = 20MB
$SUPPORTED_MIME     = @{ ".png" = "image/png"; ".jpg" = "image/jpeg"; ".jpeg" = "image/jpeg"; ".gif" = "image/gif"; ".webp" = "image/webp" }
$API_VERSION        = "2024-02-15-preview"
$AOAI_SCOPE         = "https://cognitiveservices.azure.com/.default"
$EXTRACTION_SCHEMA  = @'
{
  "diagramType": "flowchart|sequence|swimlane",
  "orientation": "LR|TD",
  "swimLanes": ["Actor1", "Actor2"],
  "nodes": [
    { "id": "A", "label": "Start", "shape": "rounded|diamond|rectangle|circle|parallelogram", "lane": "Actor1" }
  ],
  "edges": [
    { "from": "A", "to": "B", "label": "optional edge label" }
  ],
  "ambiguousNodes": ["id of any node whose label or direction was unclear"]
}
'@
#endregion

#region ── Helper: Get Azure AD token ─────────────────────────────────────────
function Get-AzureAdToken {
    # Requires the Az.Accounts module (part of Az module).
    # In production Power Automate flows, Managed Identity handles this automatically.
    if (-not (Get-Module -ListAvailable -Name Az.Accounts)) {
        throw "Az.Accounts module not found. Run: Install-Module Az -Scope CurrentUser"
    }
    Import-Module Az.Accounts -ErrorAction Stop

    $context = Get-AzContext -ErrorAction SilentlyContinue
    if (-not $context) {
        Write-Host "[Auth] No Azure context found. Launching interactive login..." -ForegroundColor Yellow
        Connect-AzAccount -ErrorAction Stop | Out-Null
    }

    $tokenResult = Get-AzAccessToken -ResourceUrl $AOAI_SCOPE -ErrorAction Stop
    return $tokenResult.Token
}
#endregion

#region ── Helper: Convert JSON schema to Mermaid .mmd ───────────────────────
function ConvertTo-MermaidMmd {
    param(
        [PSCustomObject] $Schema,
        [string]         $Owner,
        [string]         $ProcessArea
    )

    $today      = (Get-Date).ToString("yyyy-MM-dd")
    $diagramType = $Schema.diagramType
    $orientation = if ($Schema.orientation) { $Schema.orientation } else { "TD" }

    # Build header
    $lines = @(
        "%% Chartis Changelog",
        "%% Owner: $Owner",
        "%% Effective Date: $today",
        "%% Change Summary: Ingested from uploaded image — pending human review",
        "%% Status: Draft",
        "%% Process Area: $ProcessArea",
        ""
    )

    # Shape mapping
    $shapeFn = {
        param([string]$id, [string]$label, [string]$shape)
        switch ($shape) {
            "diamond"       { return "$id{$label}" }
            "circle"        { return "$id(($label))" }
            "rounded"       { return "$id([$label])" }
            "parallelogram" { return "$id[/$label/]" }
            default         { return "$id[$label]" }
        }
    }

    if ($diagramType -eq "sequence") {
        $lines += "sequenceDiagram"
        foreach ($edge in $Schema.edges) {
            $fromNode  = $Schema.nodes | Where-Object { $_.id -eq $edge.from } | Select-Object -First 1
            $toNode    = $Schema.nodes | Where-Object { $_.id -eq $edge.to }   | Select-Object -First 1
            $fromLabel = if ($fromNode) { $fromNode.label } else { $edge.from }
            $toLabel   = if ($toNode)   { $toNode.label }   else { $edge.to }
            $edgeLabel = if ($edge.label) { ": $($edge.label)" } else { "" }
            $lines += "  $fromLabel->>${toLabel}$edgeLabel"
        }
    }
    elseif ($Schema.swimLanes -and $Schema.swimLanes.Count -gt 0) {
        $lines += "flowchart $orientation"
        foreach ($lane in $Schema.swimLanes) {
            $lines += "  subgraph $lane"
            $nodesInLane = $Schema.nodes | Where-Object { $_.lane -eq $lane }
            foreach ($node in $nodesInLane) {
                $nodeDef = & $shapeFn $node.id $node.label $node.shape
                $lines += "    $nodeDef"
            }
            $lines += "  end"
        }
        # Nodes not assigned to any lane
        $unassigned = $Schema.nodes | Where-Object { -not $_.lane -or $_.lane -notin $Schema.swimLanes }
        foreach ($node in $unassigned) {
            $nodeDef = & $shapeFn $node.id $node.label $node.shape
            $lines += "  $nodeDef"
        }
        $lines += ""
        foreach ($edge in $Schema.edges) {
            $arrow = if ($edge.label) { "-->|$($edge.label)|" } else { "-->" }
            $lines += "  $($edge.from) $arrow $($edge.to)"
        }
    }
    else {
        $lines += "flowchart $orientation"
        foreach ($node in $Schema.nodes) {
            $nodeDef = & $shapeFn $node.id $node.label $node.shape
            $lines += "  $nodeDef"
        }
        $lines += ""
        foreach ($edge in $Schema.edges) {
            $arrow = if ($edge.label) { "-->|$($edge.label)|" } else { "-->" }
            $lines += "  $($edge.from) $arrow $($edge.to)"
        }
    }

    return $lines -join "`n"
}
#endregion

#region ── Main ───────────────────────────────────────────────────────────────
Write-Host ""
Write-Host "Chartis — Image Ingestion Test" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan

# 1. Validate input file
$ext = [System.IO.Path]::GetExtension($ImagePath).ToLower()
if (-not $SUPPORTED_MIME.ContainsKey($ext)) {
    Write-Error "Unsupported file type '$ext'. Supported: $($SUPPORTED_MIME.Keys -join ', ')"
    exit 1
}

$fileInfo = Get-Item $ImagePath
if ($fileInfo.Length -gt $MAX_IMAGE_BYTES) {
    Write-Error "Image exceeds 20 MB limit ($([Math]::Round($fileInfo.Length / 1MB, 1)) MB). Please reduce the image size."
    exit 1
}

Write-Host "[1/5] Image validated: $($fileInfo.Name) ($([Math]::Round($fileInfo.Length / 1KB, 1)) KB)" -ForegroundColor Green

# 2. Base64-encode image
$imageBytes  = [System.IO.File]::ReadAllBytes($ImagePath)
$base64Image = [Convert]::ToBase64String($imageBytes)
$mimeType    = $SUPPORTED_MIME[$ext]
$dataUri     = "data:$mimeType;base64,$base64Image"
Write-Host "[2/5] Image encoded to base64" -ForegroundColor Green

# 3. Acquire Azure AD token
Write-Host "[3/5] Acquiring Azure AD token for Azure OpenAI..." -ForegroundColor Yellow
$bearerToken = Get-AzureAdToken
Write-Host "[3/5] Token acquired" -ForegroundColor Green

# 4. Call Azure OpenAI GPT-4o Vision
$endpoint = "https://$AoaiResourceName.openai.azure.com/openai/deployments/$DeploymentName/chat/completions?api-version=$API_VERSION"

$requestBody = @{
    messages    = @(
        @{
            role    = "system"
            content = "You are a precise diagram analysis engine. Your only job is to extract process flow structure from images and return it as structured JSON. Never describe the image in prose. Return only valid JSON with no markdown code fences."
        },
        @{
            role    = "user"
            content = @(
                @{
                    type = "text"
                    text = "Analyze this process diagram image. Extract every node, decision point, swim lane, actor label, and directional edge. Return ONLY valid JSON matching this exact schema:`n$EXTRACTION_SCHEMA"
                },
                @{
                    type      = "image_url"
                    image_url = @{
                        url    = $dataUri
                        detail = "high"
                    }
                }
            )
        }
    )
    max_tokens  = 2000
    temperature = 0
} | ConvertTo-Json -Depth 10

Write-Host "[4/5] Calling Azure OpenAI GPT-4o Vision at: $AoaiResourceName..." -ForegroundColor Yellow

$headers = @{
    "Authorization" = "Bearer $bearerToken"
    "Content-Type"  = "application/json"
}

try {
    $response = Invoke-RestMethod -Uri $endpoint -Method Post -Headers $headers -Body $requestBody -ErrorAction Stop
}
catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    Write-Error "Azure OpenAI API call failed (HTTP $statusCode): $($_.Exception.Message)"
    exit 1
}

$rawContent = $response.choices[0].message.content
Write-Host "[4/5] GPT-4o Vision response received" -ForegroundColor Green

# 5. Parse JSON and convert to Mermaid
Write-Host "[5/5] Converting extracted structure to Mermaid..." -ForegroundColor Yellow

# Strip markdown code fences if present (defensive)
$cleanJson = $rawContent -replace '```json', '' -replace '```', '' | ForEach-Object { $_.Trim() }

try {
    $schema = $cleanJson | ConvertFrom-Json -ErrorAction Stop
}
catch {
    Write-Error "GPT-4o returned invalid JSON. Raw response:`n$rawContent"
    exit 1
}

# Warn about ambiguous nodes
if ($schema.ambiguousNodes -and $schema.ambiguousNodes.Count -gt 0) {
    Write-Host ""
    Write-Warning "Confidence note — GPT-4o was uncertain about the following nodes:"
    foreach ($nodeId in $schema.ambiguousNodes) {
        $node = $schema.nodes | Where-Object { $_.id -eq $nodeId } | Select-Object -First 1
        $label = if ($node) { $node.label } else { "(unknown)" }
        Write-Warning "  Node $nodeId — '$label' — please verify before publishing"
    }
    Write-Host ""
}

$mermaidContent = ConvertTo-MermaidMmd -Schema $schema -Owner $Owner -ProcessArea $ProcessArea

# 6. Write output file
$baseName   = [System.IO.Path]::GetFileNameWithoutExtension($ImagePath)
$outputFile = Join-Path (Resolve-Path $OutputDir) "$baseName-ingested.mmd"

if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}

Set-Content -Path $outputFile -Value $mermaidContent -Encoding UTF8
Write-Host "[5/5] Mermaid file written: $outputFile" -ForegroundColor Green

# 7. Print summary
Write-Host ""
Write-Host "Result Summary" -ForegroundColor Cyan
Write-Host "--------------" -ForegroundColor Cyan
Write-Host "  Diagram type : $($schema.diagramType)"
Write-Host "  Orientation  : $($schema.orientation)"
Write-Host "  Nodes        : $($schema.nodes.Count)"
Write-Host "  Edges        : $($schema.edges.Count)"
Write-Host "  Swim lanes   : $($schema.swimLanes.Count)"
Write-Host "  Ambiguous    : $($schema.ambiguousNodes.Count)"
Write-Host "  Output file  : $outputFile"
Write-Host ""
Write-Host "Next step: Review the .mmd file, then upload to SharePoint via Chartis 'Ingest Image' topic." -ForegroundColor Yellow
Write-Host ""

# Print the generated Mermaid for quick review
Write-Host "Generated .mmd content:" -ForegroundColor Cyan
Write-Host "------------------------" -ForegroundColor Cyan
Write-Host $mermaidContent
#endregion
