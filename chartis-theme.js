/**
 * Chartis Design System — Theme Engine  (chartis-theme.js)
 *
 * Provides three integration points for diagram-studio.html:
 *
 *   ChartisTheme.mermaidConfig
 *     Drop-in replacement for the mermaid.initialize({...}) config object.
 *     Uses Fluent dark-mode base tokens.
 *
 *   ChartisTheme.injectTheme(mmdSource) → string
 *     Pre-processes .mmd source before passing to mermaid.render():
 *       • Prepends %%{init}%% block with process-area-specific themeVariables
 *       • Appends standard classDef blocks if none exist in the source
 *     Returns the modified source string (original is never mutated).
 *
 *   ChartisTheme.applyPostRender(svgEl, changelog, rawSrc)
 *     Post-processes the rendered SVG element:
 *       • Sets data-area on the SVG for CSS area-palette selectors
 *       • Tags .edgePath elements with data-rel for arrow-style CSS
 *       • Sets --current-status-color CSS var on #diagram-output
 *       • Injects an area-pill badge into the renderer pane label
 *
 * No external dependencies. Must be loaded after mermaid.min.js.
 */

/* global mermaid */

const ChartisTheme = (() => {
  'use strict';

  // ── FLUENT DESIGN TOKENS ────────────────────────────────────────────────
  const T = {
    // Fluent brand
    commBlue:      '#0078d4',
    commBlueLight: '#2899f5',
    commBlueEdge:  '#3a95d4',
    green:         '#107c10',
    greenLight:    '#54b054',
    greenEdge:     '#3aaa3a',
    gold:          '#c19c00',
    goldLight:     '#e8c84a',
    goldEdge:      '#d4aa40',
    purple:        '#8764b8',
    purpleLight:   '#c0a0f0',
    purpleEdge:    '#a080d4',
    teal:          '#00b4d8',
    tealLight:     '#00d4f0',
    red:           '#a4262c',
    redLight:      '#e63946',
    // Dark mode neutrals
    bg:            '#0d1b2a',
    surface:       '#1a2d42',
    surface2:      '#1e3a5f',
    surface3:      '#2a4a6b',
    text:          '#e8f4f8',
    textDim:       '#7a9eb8',
    border:        '#2a4a6b',
    // Typography
    fontUI:   '"Segoe UI Variable", "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
    fontMono: '"Cascadia Code", "Cascadia Mono", "Fira Code", Consolas, monospace',
    fontSize: '14px',
  };

  // ── PROCESS AREA PALETTES ──────────────────────────────────────────────
  // Each palette drives the %%{init}%% themeVariables injected per render.
  const PALETTES = {
    sap: {
      label:        'SAP ERP',
      svgAttr:      'sap',
      primaryColor: '#1e3a5f',
      primaryBorder: T.commBlue,
      primaryText:  T.text,
      secondary:    '#0d2137',
      tertiary:     '#0a1826',
      lineColor:    T.commBlueEdge,
      edgeLabelBg:  T.surface,
      clusterBkg:   '#0d2137',
    },
    finance: {
      label:        'Finance',
      svgAttr:      'finance',
      primaryColor: '#1a3a22',
      primaryBorder: T.green,
      primaryText:  '#e8f8ec',
      secondary:    '#0d2010',
      tertiary:     '#081408',
      lineColor:    T.greenEdge,
      edgeLabelBg:  '#1a2d1e',
      clusterBkg:   '#0d2010',
    },
    federal: {
      label:        'Federal',
      svgAttr:      'federal',
      primaryColor: '#2e2800',
      primaryBorder: T.gold,
      primaryText:  '#f8f0cc',
      secondary:    '#1e1a00',
      tertiary:     '#141200',
      lineColor:    T.goldEdge,
      edgeLabelBg:  '#1e1a0d',
      clusterBkg:   '#1e1a00',
    },
    engineering: {
      label:        'Engineering',
      svgAttr:      'engineering',
      primaryColor: '#2e1a4e',
      primaryBorder: T.purple,
      primaryText:  '#f0e8ff',
      secondary:    '#1a0d2e',
      tertiary:     '#120820',
      lineColor:    T.purpleEdge,
      edgeLabelBg:  '#1e1535',
      clusterBkg:   '#1a0d2e',
    },
  };

  // ── NODE TYPE CLASSDEFS ────────────────────────────────────────────────
  // Injected at the end of the .mmd source when no classDef exists.
  // Provides 8 semantic node classes across 4 process areas + default.
  const CLASSDEFS = {
    sap: [
      'classDef process     fill:#1e3a5f,stroke:#0078d4,color:#e8f4f8',
      'classDef decision    fill:#1a2a40,stroke:#e8c84a,color:#e8f4f8',
      'classDef system      fill:#0d1b2e,stroke:#8764b8,color:#e8f4f8,stroke-dasharray:5 3',
      'classDef datastore   fill:#0d1e14,stroke:#107c10,color:#e8f4f8',
      'classDef success     fill:#1e3a2a,stroke:#54b054,color:#54b054',
      'classDef warning     fill:#3a2a0d,stroke:#e8c84a,color:#e8c84a',
      'classDef error       fill:#3a1010,stroke:#e63946,color:#e63946',
      'classDef external    fill:#1a1a26,stroke:#7a9eb8,color:#7a9eb8,stroke-dasharray:7 3',
    ],
    finance: [
      'classDef process     fill:#1a3a22,stroke:#107c10,color:#e8f8ec',
      'classDef decision    fill:#1a2a1a,stroke:#e8c84a,color:#e8f8ec',
      'classDef system      fill:#0d1e0d,stroke:#8764b8,color:#e8f8ec,stroke-dasharray:5 3',
      'classDef datastore   fill:#0a1a0a,stroke:#54b054,color:#e8f8ec',
      'classDef success     fill:#1a3a22,stroke:#54b054,color:#54b054',
      'classDef warning     fill:#3a2a0d,stroke:#e8c84a,color:#e8c84a',
      'classDef error       fill:#3a1010,stroke:#e63946,color:#e63946',
      'classDef external    fill:#1a1a26,stroke:#7a9eb8,color:#7a9eb8,stroke-dasharray:7 3',
    ],
    federal: [
      'classDef process     fill:#2e2800,stroke:#c19c00,color:#f8f0cc',
      'classDef decision    fill:#2a2000,stroke:#e8c84a,color:#f8f0cc',
      'classDef system      fill:#1e1800,stroke:#8764b8,color:#f8f0cc,stroke-dasharray:5 3',
      'classDef datastore   fill:#1a1a00,stroke:#54b054,color:#f8f0cc',
      'classDef success     fill:#1a2a00,stroke:#54b054,color:#a4d454',
      'classDef warning     fill:#2a2010,stroke:#c19c00,color:#e8c84a',
      'classDef error       fill:#2a1010,stroke:#e63946,color:#e63946',
      'classDef external    fill:#1a1a10,stroke:#7a9eb8,color:#7a9eb8,stroke-dasharray:7 3',
    ],
    engineering: [
      'classDef process     fill:#2e1a4e,stroke:#8764b8,color:#f0e8ff',
      'classDef decision    fill:#281540,stroke:#c0a0f0,color:#f0e8ff',
      'classDef system      fill:#1a0d2e,stroke:#0078d4,color:#f0e8ff,stroke-dasharray:5 3',
      'classDef datastore   fill:#0d1a20,stroke:#00b4d8,color:#f0e8ff',
      'classDef success     fill:#1a2a1e,stroke:#54b054,color:#a4d454',
      'classDef warning     fill:#2a2010,stroke:#e8c84a,color:#e8c84a',
      'classDef error       fill:#2a0d14,stroke:#e63946,color:#e63946',
      'classDef external    fill:#1a1528,stroke:#7a9eb8,color:#7a9eb8,stroke-dasharray:7 3',
    ],
    default: [
      'classDef process     fill:#1e3a5f,stroke:#00b4d8,color:#e8f4f8',
      'classDef decision    fill:#2a4a6b,stroke:#e8c84a,color:#e8f4f8',
      'classDef system      fill:#1a1a2e,stroke:#8764b8,color:#e8f4f8,stroke-dasharray:5 3',
      'classDef datastore   fill:#0d1e14,stroke:#107c10,color:#e8f4f8',
      'classDef success     fill:#1e3a2a,stroke:#54b054,color:#54b054',
      'classDef warning     fill:#3a2a0d,stroke:#e8c84a,color:#e8c84a',
      'classDef error       fill:#3a1010,stroke:#e63946,color:#e63946',
      'classDef external    fill:#1a1a26,stroke:#7a9eb8,color:#7a9eb8,stroke-dasharray:7 3',
    ],
  };

  // ── ARROW RELATIONSHIP KEYWORDS ────────────────────────────────────────
  // Edge labels containing any of these keywords get data-rel tagged, which
  // CSS in chartis-theme.css uses to apply per-relationship arrow styles.
  const ARROW_KEYWORDS = {
    async:    ['async', 'queue', 'event', 'notify', 'pub', 'sub', 'message', 'webhook'],
    critical: ['critical', 'mandatory', 'required', 'sla', 'compliance', 'audit', 'regulatory'],
    data:     ['data', 'sync', 'extract', 'load', 'feed', 'export', 'import', 'etl', 'stream'],
    trigger:  ['trigger', 'start', 'invoke', 'call', 'launch', 'fires', 'initiates'],
  };

  // ── STATUS COLORS ──────────────────────────────────────────────────────
  // Applied to --current-status-color CSS var on #diagram-output.
  const STATUS_COLORS = {
    approved: '#107c10',
    draft:    '#c19c00',
    archived: '#7a9eb8',
    ingested: '#8764b8',
    rejected: '#a4262c',
  };

  // ── AREA PILL LABELS ──────────────────────────────────────────────────
  const AREA_LABELS = {
    sap:         'SAP ERP',
    finance:     'Finance',
    federal:     'Federal',
    engineering: 'Engineering',
  };

  // ══════════════════════════════════════════════════════════════════════
  // PUBLIC: mermaidConfig
  // Base dark-mode config. Per-area overrides are injected via %%{init}%%
  // in injectTheme() so each render can have its own color palette.
  // ══════════════════════════════════════════════════════════════════════
  const mermaidConfig = {
    startOnLoad: false,
    theme: 'base',
    themeVariables: {
      background:          T.bg,
      mainBkg:             T.surface2,
      nodeBorder:          T.teal,
      clusterBkg:          T.surface,
      titleColor:          T.text,
      edgeLabelBackground: T.surface,
      lineColor:           '#4a8aaa',
      primaryColor:        T.surface2,
      primaryTextColor:    T.text,
      primaryBorderColor:  T.teal,
      secondaryColor:      T.bg,
      tertiaryColor:       T.surface3,
      fontFamily:          T.fontUI,
      fontSize:            T.fontSize,
    },
    flowchart: { curve: 'basis', padding: 20 },
    securityLevel: 'loose',
  };

  // ══════════════════════════════════════════════════════════════════════
  // INTERNAL: detectArea(src) → 'sap'|'finance'|'federal'|'engineering'|null
  // Reads the %% Process Area: header from the .mmd source.
  // ══════════════════════════════════════════════════════════════════════
  function detectArea(src) {
    const m = src.match(/^%%\s*Process Area:\s*(.+)$/mi);
    if (!m) return null;
    const v = m[1].trim().toLowerCase();
    if (v.startsWith('sap'))                                    return 'sap';
    if (v.startsWith('finance') || v.startsWith('fin'))         return 'finance';
    if (v.startsWith('federal') || v.startsWith('fed') || v.startsWith('gov')) return 'federal';
    if (v.startsWith('engineering') || v.startsWith('eng'))     return 'engineering';
    return null;
  }

  // ══════════════════════════════════════════════════════════════════════
  // INTERNAL: hasAnyClassDef(src) → boolean
  // True if the source already defines any classDef. Prevents double-
  // injection when the user has hand-authored their own styles.
  // ══════════════════════════════════════════════════════════════════════
  function hasAnyClassDef(src) {
    return /^\s*classDef\s+/mi.test(src);
  }

  // ══════════════════════════════════════════════════════════════════════
  // PUBLIC: injectTheme(src) → string
  //
  // 1. Prepends %%{init: {...}}%% with area-specific Mermaid themeVariables.
  //    Skipped if source already starts with %%{ (user owns their init block).
  // 2. Appends classDef block if no classDef exists in source.
  //    This provides :::process / :::decision / :::system / :::datastore.
  //
  // The original string is never mutated.
  // ══════════════════════════════════════════════════════════════════════
  function injectTheme(src) {
    const area    = detectArea(src);
    const palette = area ? PALETTES[area] : null;
    let out = src;

    // 1. Inject %%{init}%% for area-specific Mermaid palette
    if (palette && !out.trimStart().startsWith('%%{')) {
      const initDirective = {
        theme: 'base',
        themeVariables: {
          background:          T.bg,
          mainBkg:             palette.primaryColor,
          nodeBorder:          palette.primaryBorder,
          clusterBkg:          palette.clusterBkg,
          titleColor:          palette.primaryText,
          edgeLabelBackground: palette.edgeLabelBg,
          lineColor:           palette.lineColor,
          primaryColor:        palette.primaryColor,
          primaryTextColor:    palette.primaryText,
          primaryBorderColor:  palette.primaryBorder,
          secondaryColor:      palette.secondary,
          tertiaryColor:       palette.tertiary,
          fontFamily:          T.fontUI,
          fontSize:            T.fontSize,
        },
        flowchart: { curve: 'basis', padding: 20 },
      };
      out = `%%{init: ${JSON.stringify(initDirective)}}%%\n` + out;
    }

    // 2. Append semantic classDefs if none exist
    if (!hasAnyClassDef(out)) {
      const defs = CLASSDEFS[area || 'default'];
      out = out.trimEnd() + '\n\n' + defs.join('\n') + '\n';
    }

    return out;
  }

  // ══════════════════════════════════════════════════════════════════════
  // PUBLIC: applyPostRender(svgEl, changelog, rawSrc)
  //
  // Called after mermaid.render() writes the SVG into #diagram-output.
  //   svgEl     — the rendered <svg> element
  //   changelog — object from parseChangelog(rawSrc)
  //   rawSrc    — original .mmd string (before injectTheme)
  // ══════════════════════════════════════════════════════════════════════
  function applyPostRender(svgEl, changelog, rawSrc) {
    if (!svgEl) return;

    const area = rawSrc ? detectArea(rawSrc) : null;

    // 1. Tag SVG with data-area so CSS palette selectors activate
    if (area) {
      svgEl.setAttribute('data-area', area);
    } else {
      svgEl.removeAttribute('data-area');
    }

    // 2. Tag edge paths with data-rel based on their label text content.
    //    Mermaid orders .edgeLabel elements to match .edgePath elements,
    //    so we pair them by index.
    _tagEdgeRelationships(svgEl);

    // 3. Set --current-status-color on #diagram-output based on Status header
    if (changelog && changelog['Status']) {
      const statusKey = changelog['Status'].toLowerCase();
      const color = STATUS_COLORS[statusKey] || STATUS_COLORS.draft;
      const wrapper = svgEl.closest?.('#diagram-output') ?? document.getElementById('diagram-output');
      if (wrapper) {
        wrapper.style.setProperty('--current-status-color', color);
      }
    }

    // 4. Update the renderer pane label with an area pill badge
    _updateAreaPill(area);
  }

  // ── INTERNAL: tag edge paths with data-rel ────────────────────────────
  function _tagEdgeRelationships(svgEl) {
    // Collect edge label text elements in document order
    const labelEls = Array.from(
      svgEl.querySelectorAll('.edgeLabel foreignObject, .edgeLabel text, .edgeLabel span')
    );
    // Collect edge path containers in document order
    const pathEls = Array.from(
      svgEl.querySelectorAll('.edgePath, .flowchart-link')
    );

    // Build a flat list of { text, index } for matched labels
    // (foreignObject / text can both appear; pick the closest text node)
    const labelTexts = labelEls
      .map(el => (el.textContent || '').toLowerCase().trim())
      .filter(t => t.length > 0);

    labelTexts.forEach((text, i) => {
      const target = pathEls[i];
      if (!target) return;
      for (const [rel, keywords] of Object.entries(ARROW_KEYWORDS)) {
        if (keywords.some(kw => text.includes(kw))) {
          target.setAttribute('data-rel', rel);
          break;
        }
      }
    });
  }

  // ── INTERNAL: update area pill in the renderer pane label ─────────────
  function _updateAreaPill(area) {
    const paneLabel = document.querySelector('.renderer-pane .pane-label');
    if (!paneLabel) return;

    // Remove any stale pill
    paneLabel.querySelectorAll('.area-pill').forEach(el => el.remove());

    if (!area) return;

    const pill = document.createElement('span');
    pill.className = 'area-pill';
    pill.dataset.area = area;
    pill.textContent = AREA_LABELS[area] ?? area.toUpperCase();
    paneLabel.appendChild(pill);
  }

  // ══════════════════════════════════════════════════════════════════════
  // PUBLIC API
  // ══════════════════════════════════════════════════════════════════════
  return {
    /** Fluent token constants — read-only reference */
    tokens: Object.freeze(T),
    /** Process area palette definitions */
    palettes: Object.freeze(PALETTES),
    /** classDef strings per area */
    nodeClassDefs: Object.freeze(CLASSDEFS),
    /** Drop-in mermaid.initialize() config */
    mermaidConfig,
    /** Detect process area from .mmd source */
    detectArea,
    /** Pre-process .mmd source before mermaid.render() */
    injectTheme,
    /** Post-process SVG after mermaid.render() */
    applyPostRender,
  };
})();
