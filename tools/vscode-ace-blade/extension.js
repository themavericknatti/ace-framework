'use strict';

const vscode = require('vscode');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const {
  DIRECTIVE_CATEGORIES,
  DIRECTIVE_DOCS,
  LOOP_PROPERTY_DOCS,
  ECHO_DOCS,
  DIRECTIVE_SIGNATURES,
  VIEW_REF_DIRECTIVES,
  isAceTemplate,
  scanDocument,
  analyzeDocument,
  formatDocument,
  parseComponentProps,
  findViewRefAtOffset,
  findActiveSignatureAtOffset,
} = require('./ace-engine');

/**
 * High-contrast, maximally separated 12-hue color palette for Ace directives.
 * Every category sits far apart on the color wheel with subtle pill accents
 * so templates stay vibrant and scannable on any dark or light VS Code theme.
 */
const CATEGORY_STYLES = {
  // 300° Magenta
  conditional: {
    borderRadius: '3px',
    dark: { color: '#ff55ff', fontWeight: '700', backgroundColor: 'rgba(255, 85, 255, 0.10)' },
    light: { color: '#a800b8', fontWeight: '700', backgroundColor: 'rgba(168, 0, 184, 0.08)' },
  },
  // 26° Vivid Orange
  loop: {
    borderRadius: '3px',
    dark: { color: '#ff8a00', fontWeight: '700', backgroundColor: 'rgba(255, 138, 0, 0.12)' },
    light: { color: '#c84b00', fontWeight: '700', backgroundColor: 'rgba(200, 75, 0, 0.09)' },
  },
  // 218° Electric Royal Blue
  layout: {
    borderRadius: '3px',
    dark: { color: '#4da6ff', fontWeight: '700', backgroundColor: 'rgba(77, 166, 255, 0.12)' },
    light: { color: '#0050d8', fontWeight: '700', backgroundColor: 'rgba(0, 80, 216, 0.08)' },
  },
  // 85° Bright Lime (maximally separated from yellow {{ }} echoes!)
  component: {
    borderRadius: '3px',
    dark: { color: '#9dff00', fontWeight: '700', backgroundColor: 'rgba(157, 255, 0, 0.10)' },
    light: { color: '#387600', fontWeight: '700', backgroundColor: 'rgba(56, 118, 0, 0.09)' },
  },
  // 150° Emerald Mint
  security: {
    borderRadius: '3px',
    dark: { color: '#00e68a', fontWeight: '700', backgroundColor: 'rgba(0, 230, 138, 0.10)' },
    light: { color: '#007a47', fontWeight: '700', backgroundColor: 'rgba(0, 122, 71, 0.08)' },
  },
  // 184° Electric Cyan
  helper: {
    borderRadius: '3px',
    dark: { color: '#00e5ff', fontWeight: '700', backgroundColor: 'rgba(0, 229, 255, 0.10)' },
    light: { color: '#006e8a', fontWeight: '700', backgroundColor: 'rgba(0, 110, 138, 0.08)' },
  },
  // 336° Hot Pink
  asset: {
    borderRadius: '3px',
    dark: { color: '#ff4d94', fontWeight: '700', backgroundColor: 'rgba(255, 77, 148, 0.12)' },
    light: { color: '#c20055', fontWeight: '700', backgroundColor: 'rgba(194, 0, 85, 0.09)' },
  },
  // 40° Warm Gold-Bronze Pill (clearly distinct from magenta @if and yellow {{ }})
  php: {
    borderRadius: '3px',
    dark: {
      color: '#f0c980',
      fontWeight: '700',
      backgroundColor: 'rgba(240, 201, 128, 0.14)',
      border: '1px solid rgba(240, 201, 128, 0.32)',
    },
    light: {
      color: '#7a4f00',
      fontWeight: '700',
      backgroundColor: 'rgba(122, 79, 0, 0.10)',
      border: '1px solid rgba(122, 79, 0, 0.28)',
    },
  },
  // 350° Alarm Crimson Badge
  debug: {
    borderRadius: '3px',
    dark: {
      color: '#ff3355',
      fontWeight: '800',
      backgroundColor: 'rgba(255, 51, 85, 0.22)',
      border: '1px solid rgba(255, 51, 85, 0.55)',
    },
    light: {
      color: '#c40028',
      fontWeight: '800',
      backgroundColor: 'rgba(196, 0, 40, 0.12)',
      border: '1px solid rgba(196, 0, 40, 0.45)',
    },
  },
  // 54° Sunburst Yellow
  echoDelim: {
    borderRadius: '2px',
    dark: {
      color: '#ffe600',
      fontWeight: '800',
      backgroundColor: 'rgba(255, 230, 0, 0.14)',
    },
    light: {
      color: '#946200',
      fontWeight: '800',
      backgroundColor: 'rgba(234, 179, 8, 0.18)',
    },
  },
  // 10° Bright Vermilion Red (unescaped HTML warning accent)
  rawDelim: {
    borderRadius: '2px',
    dark: {
      color: '#ff5232',
      fontWeight: '800',
      backgroundColor: 'rgba(255, 82, 50, 0.20)',
      textDecoration: 'underline wavy rgba(255, 82, 50, 0.7)',
    },
    light: {
      color: '#d92600',
      fontWeight: '800',
      backgroundColor: 'rgba(217, 38, 0, 0.12)',
      textDecoration: 'underline wavy rgba(217, 38, 0, 0.6)',
    },
  },
  // Muted Slate Italic
  comment: {
    dark: { color: '#7b8a9f', fontStyle: 'italic' },
    light: { color: '#64748b', fontStyle: 'italic' },
  },
  // Dotted Escape Pill
  escape: {
    borderRadius: '2px',
    dark: {
      color: '#cbd5e1',
      fontStyle: 'italic',
      backgroundColor: 'rgba(148, 163, 184, 0.14)',
      border: '1px dotted rgba(148, 163, 184, 0.45)',
    },
    light: {
      color: '#475569',
      fontStyle: 'italic',
      backgroundColor: 'rgba(100, 116, 139, 0.12)',
      border: '1px dotted rgba(100, 116, 139, 0.45)',
    },
  },
  // 168° Bright Aqua-Mint Italic
  loopVar: {
    dark: {
      color: '#5efce8',
      fontStyle: 'italic',
      fontWeight: '600',
      textDecoration: 'underline rgba(94, 252, 232, 0.45)',
    },
    light: {
      color: '#00796b',
      fontStyle: 'italic',
      fontWeight: '600',
      textDecoration: 'underline rgba(0, 121, 107, 0.45)',
    },
  },
};

const MATCH_DECORATION_STYLE = {
  borderRadius: '3px',
  dark: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    border: '1px solid rgba(255, 255, 255, 0.65)',
  },
  light: {
    backgroundColor: 'rgba(15, 23, 42, 0.10)',
    border: '1px solid rgba(15, 23, 42, 0.55)',
  },
};

const CATEGORY_LABELS = {
  conditional: 'Control Flow',
  loop: 'Loop',
  layout: 'Layout / Section',
  component: 'Component / Include',
  security: 'Auth / Security / Validation',
  helper: 'Attribute / Helper',
  asset: 'Asset / CSS / Template',
  php: 'PHP / Verbatim',
  debug: 'Debug',
};

const SNIPPET_BODIES = {
  extends: "@extends('${1:layouts/main}')",
  layout: "@layout('${1:layouts/main}')",
  section: "@section('${1:content}')\n    $0\n@endsection",
  yield: "@yield('${1:content}', '${2:}')",
  push: "@push('${1:scripts}')\n    $0\n@endpush",
  prepend: "@prepend('${1:styles}')\n    $0\n@endprepend",
  stack: "@stack('${1:scripts}')",
  once: "@once\n    $0\n@endonce",
  if: "@if(${1:$condition})\n    $0\n@endif",
  elseif: "@elseif(${1:$condition})",
  unless: "@unless(${1:$condition})\n    $0\n@endunless",
  isset: "@isset(${1:$variable})\n    $0\n@endisset",
  switch: "@switch(${1:$value})\n    @case('${2:match}')\n        $3\n        @break\n    @default\n        $0\n@endswitch",
  case: "@case('${1:value}')",
  foreach: "@foreach(${1:$items} as ${2:$item})\n    $0\n@endforeach",
  forelse: "@forelse(${1:$items} as ${2:$item})\n    $3\n@empty\n    $0\n@endforelse",
  for: "@for(${1:$i = 0}; ${2:$i < $count}; ${3:$i++})\n    $0\n@endfor",
  while: "@while(${1:$condition})\n    $0\n@endwhile",
  include: "@include('${1:partials/card}', [${2}])",
  includeIf: "@includeIf('${1:partials/optional}', [${2}])",
  includeFirst: "@includeFirst(['${1:custom/view}', '${2:default/view}'], [${3}])",
  includeWhen: "@includeWhen(${1:$condition}, '${2:partials/card}', [${3}])",
  includeUnless: "@includeUnless(${1:$condition}, '${2:partials/card}', [${3}])",
  each: "@each('${1:partials/item}', ${2:$items}, '${3:item}', '${4:partials/empty}')",
  component: "@component('${1:components/alert}', [${2}])\n    $0\n@endcomponent",
  slot: "@slot('${1:header}')\n    $0\n@endslot",
  props: "@props([\n    '${1:type}' => '${2:info}',\n])",
  auth: "@auth\n    $0\n@endauth",
  guest: "@guest\n    $0\n@endguest",
  can: "@can('${1:update}', ${2:$model})\n    $0\n@endcan",
  cannot: "@cannot('${1:delete}', ${2:$model})\n    $0\n@endcannot",
  canany: "@canany(['${1:update}', '${2:delete}'], ${3:$model})\n    $0\n@endcanany",
  env: "@env('${1:development}')\n    $0\n@endenv",
  production: "@production\n    $0\n@endproduction",
  method: "@method('${1:PUT}')",
  session: "@session('${1:status}')\n    $0\n@endsession",
  error: "@error('${1:field}')\n    <p class=\"error\">{{ $message }}</p>\n@enderror",
  class: "@class(['${1:base}', '${2:active}' => ${3:$condition}])",
  style: "@style(['${1:color}' => ${2:$value}])",
  json: "@json(${1:$data})",
  checked: "@checked(${1:$condition})",
  selected: "@selected(${1:$condition})",
  disabled: "@disabled(${1:$condition})",
  readonly: "@readonly(${1:$condition})",
  required: "@required(${1:$condition})",
  url: "@url(${1:route('home')})",
  lang: "@lang('${1:messages.welcome}')",
  paginate: "@paginate(${1:$paginator})",
  vite: "@vite('${1:resources/js/app.js}')",
  template: "@template('${1:premium}')\n    $0\n@endtemplate",
  templateAsset: "@templateAsset('${1:css/theme.css}')",
  php: "@php\n    $0\n@endphp",
  verbatim: "@verbatim\n    $0\n@endverbatim",
  dd: "@dd(${1:$value})",
  dump: "@dump(${1:$value})",
};

const analysisCache = new Map();

function getAnalysis(document) {
  const key = document.uri.toString();
  const cached = analysisCache.get(key);
  if (cached && cached.version === document.version) {
    return cached.data;
  }
  const data = analyzeDocument(document.getText());
  analysisCache.set(key, { version: document.version, data });
  return data;
}

function getConfig() {
  return vscode.workspace.getConfiguration('aceBlade');
}

function isAceDoc(document) {
  if (!document || document.uri.scheme === 'output') return false;
  return isAceTemplate(document.getText(), document.fileName, document.languageId);
}

/**
 * Locate the `views/` directory for a given document.
 */
function findViewsRoot(document) {
  const normalized = String(document.fileName || '').replace(/\\/g, '/');
  const idx = normalized.toLowerCase().lastIndexOf('/views/');
  if (idx !== -1) {
    return normalized.slice(0, idx + '/views'.length);
  }
  const folder = vscode.workspace.getWorkspaceFolder(document.uri) || vscode.workspace.workspaceFolders?.[0];
  if (folder) {
    const candidate = path.join(folder.uri.fsPath, 'views');
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

/**
 * Resolve a view/component name (e.g. 'components/alert') to a file path on disk.
 */
function resolveViewFile(viewsRoot, viewName) {
  if (!viewsRoot || !viewName) return null;
  const clean = String(viewName).replace(/\.\./g, '').replace(/^[/\\]+/, '');
  if (!clean) return null;

  const candidates = [
    path.join(viewsRoot, `${clean}.php`),
    path.join(viewsRoot, `${clean}.ace.php`),
    path.join(viewsRoot, `${clean}.ace`),
  ];

  // Also check views/templates/*/clean.php as fallback
  const templatesDir = path.join(viewsRoot, 'templates');
  if (fs.existsSync(templatesDir)) {
    try {
      for (const entry of fs.readdirSync(templatesDir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
          candidates.push(path.join(templatesDir, entry.name, `${clean}.php`));
        }
      }
    } catch (_) {
      // ignore permission errors
    }
  }

  for (const file of candidates) {
    if (fs.existsSync(file) && fs.statSync(file).isFile()) {
      return file;
    }
  }
  return null;
}

/**
 * Recursively list view template names under `views/`.
 */
function listViewNames(viewsRoot) {
  if (!viewsRoot || !fs.existsSync(viewsRoot)) return [];
  const results = [];
  const walk = (dir, relPrefix) => {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (_) {
      return;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        walk(full, rel);
      } else if (entry.isFile()) {
        if (entry.name.endsWith('.ace.php')) {
          results.push({ name: rel.slice(0, -8), file: full });
        } else if (entry.name.endsWith('.php') || entry.name.endsWith('.ace')) {
          results.push({ name: rel.replace(/\.(php|ace)$/, ''), file: full });
        }
      }
    }
  };
  walk(viewsRoot, '');
  return results;
}

function buildDirectiveMarkdown(name, tokCategory) {
  const doc = DIRECTIVE_DOCS[name];
  if (!doc) return null;
  const catKey = tokCategory || DIRECTIVE_CATEGORIES[name] || (name === 'empty' ? 'conditional' : null);
  const label = catKey ? CATEGORY_LABELS[catKey] || catKey : 'Directive';

  const md = new vscode.MarkdownString();
  md.isTrusted = false;
  md.appendMarkdown(`**Ace Blade** · _${label}_\n\n`);
  md.appendCodeblock(doc.signature, 'ace-blade');
  md.appendMarkdown(`\n${doc.desc}\n`);
  if (doc.closes) {
    md.appendMarkdown(`\nClosed by: \`${doc.closes}\`\n`);
  }
  if (doc.php) {
    md.appendMarkdown(`\nCompiles to:\n`);
    md.appendCodeblock(doc.php, 'php');
  }
  return md;
}

function buildViewRefMarkdown(ref, viewsRoot) {
  const resolved = resolveViewFile(viewsRoot, ref.viewName);
  const md = new vscode.MarkdownString();
  const kind = ref.directive === 'component'
    ? 'Component'
    : (ref.directive === 'extends' || ref.directive === 'layout' ? 'Layout' : 'View / Partial');

  if (!resolved) {
    md.appendMarkdown(`**Ace ${kind}** · \`${ref.viewName}\`\n\n`);
    md.appendMarkdown(`⚠️ File not found in \`views/${ref.viewName}.php\`.`);
    return md;
  }

  const rel = viewsRoot ? path.relative(path.dirname(viewsRoot), resolved).replace(/\\/g, '/') : resolved;
  md.appendMarkdown(`**Ace ${kind}** · \`${rel}\`\n\n`);

  let source = '';
  try {
    source = fs.readFileSync(resolved, 'utf8');
  } catch (_) {
    return md;
  }

  const props = parseComponentProps(source);
  if (props.length > 0) {
    md.appendMarkdown(`**Props (\`@props\`):**\n`);
    for (const p of props) {
      md.appendMarkdown(`- \`$${p.name}\` (default: \`${p.defaultValue}\`)\n`);
    }
    md.appendMarkdown('\n');
  } else if (ref.directive === 'component') {
    md.appendMarkdown(`_No \`@props\` declared — accepts \`$slot\` and passed variables._\n\n`);
  }

  // Show @yield slots for layouts
  if (ref.directive === 'extends' || ref.directive === 'layout') {
    const yields = new Set();
    const yRe = /@yield\s*\(\s*['"]([^'"]+)['"]/g;
    let m;
    while ((m = yRe.exec(source)) !== null) yields.add(m[1]);
    if (yields.size > 0) {
      md.appendMarkdown(`**Sections (\`@yield\`):** ${Array.from(yields).map((s) => `\`${s}\``).join(', ')}\n\n`);
    }
    const stacks = new Set();
    const sRe = /@stack\s*\(\s*['"]([^'"]+)['"]/g;
    while ((m = sRe.exec(source)) !== null) stacks.add(m[1]);
    if (stacks.size > 0) {
      md.appendMarkdown(`**Stacks (\`@stack\`):** ${Array.from(stacks).map((s) => `\`${s}\``).join(', ')}\n\n`);
    }
  }

  md.appendMarkdown(`_Ctrl+Click to open \`${rel}\`_`);
  return md;
}

function activate(context) {
  const diagnostics = vscode.languages.createDiagnosticCollection('ace-blade');
  context.subscriptions.push(diagnostics);

  // Create category decoration types
  const decorations = {};
  for (const [key, style] of Object.entries(CATEGORY_STYLES)) {
    decorations[key] = vscode.window.createTextEditorDecorationType(style);
    context.subscriptions.push(decorations[key]);
  }
  const matchDecoration = vscode.window.createTextEditorDecorationType(MATCH_DECORATION_STYLE);
  context.subscriptions.push(matchDecoration);

  function clearEditorDecorations(editor) {
    for (const dec of Object.values(decorations)) {
      editor.setDecorations(dec, []);
    }
    editor.setDecorations(matchDecoration, []);
  }

  function applyColorDecorations(editor) {
    if (!editor) return;
    const doc = editor.document;
    if (!isAceDoc(doc)) {
      clearEditorDecorations(editor);
      return;
    }

    const cfg = getConfig();
    if (!cfg.get('colorfulDirectives', true)) {
      for (const dec of Object.values(decorations)) {
        editor.setDecorations(dec, []);
      }
      return;
    }

    const { scan } = getAnalysis(doc);
    const buckets = {};
    for (const key of Object.keys(decorations)) {
      buckets[key] = [];
    }

    const rangeOf = (start, end) => new vscode.Range(doc.positionAt(start), doc.positionAt(end));

    for (const tok of scan.tokens) {
      if (tok.kind === 'directive') {
        if (buckets[tok.category]) {
          buckets[tok.category].push(rangeOf(tok.nameStart, tok.nameEnd));
        }
      } else if (tok.kind === 'echo') {
        buckets.echoDelim.push(rangeOf(tok.start, tok.openEnd));
        buckets.echoDelim.push(rangeOf(tok.closeStart, tok.end));
      } else if (tok.kind === 'rawEcho') {
        buckets.rawDelim.push(rangeOf(tok.start, tok.openEnd));
        buckets.rawDelim.push(rangeOf(tok.closeStart, tok.end));
      } else if (tok.kind === 'comment') {
        buckets.comment.push(rangeOf(tok.start, tok.end));
      } else if (tok.kind === 'escape') {
        buckets.escape.push(rangeOf(tok.start, tok.end));
      }
    }

    for (const lv of scan.loopVars) {
      buckets.loopVar.push(rangeOf(lv.start, lv.end));
    }

    for (const [key, ranges] of Object.entries(buckets)) {
      editor.setDecorations(decorations[key], ranges);
    }
  }

  function applyMatchDecorations(editor) {
    if (!editor) return;
    const doc = editor.document;
    if (!isAceDoc(doc) || !getConfig().get('highlightMatchingDirectives', true)) {
      editor.setDecorations(matchDecoration, []);
      return;
    }

    const offset = doc.offsetAt(editor.selection.active);
    const { groups } = getAnalysis(doc);

    let matchedGroup = null;
    for (const group of groups) {
      for (const m of group.members) {
        if (offset >= m.nameStart && offset <= m.nameEnd) {
          matchedGroup = group;
          break;
        }
      }
      if (matchedGroup) break;
    }

    if (!matchedGroup) {
      editor.setDecorations(matchDecoration, []);
      return;
    }

    const ranges = matchedGroup.members.map(
      (m) => new vscode.Range(doc.positionAt(m.nameStart), doc.positionAt(m.nameEnd))
    );
    editor.setDecorations(matchDecoration, ranges);
  }

  function updateDiagnostics(doc) {
    if (!doc) return;
    if (!isAceDoc(doc) || !getConfig().get('diagnostics', true)) {
      diagnostics.delete(doc.uri);
      return;
    }

    const { issues } = getAnalysis(doc);
    const items = issues.map((issue) => {
      const range = new vscode.Range(doc.positionAt(issue.start), doc.positionAt(issue.end));
      const severity =
        issue.severity === 'warning'
          ? vscode.DiagnosticSeverity.Warning
          : vscode.DiagnosticSeverity.Error;
      const diag = new vscode.Diagnostic(range, issue.message, severity);
      diag.source = 'Ace Blade';
      diag.code = issue.directive;
      return diag;
    });
    diagnostics.set(doc.uri, items);
  }

  let debounceTimer = null;
  function scheduleUpdate(doc) {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      updateDiagnostics(doc);
      for (const editor of vscode.window.visibleTextEditors) {
        if (editor.document === doc) {
          applyColorDecorations(editor);
          applyMatchDecorations(editor);
        }
      }
    }, 120);
  }

  // Initial pass for all visible editors
  for (const editor of vscode.window.visibleTextEditors) {
    applyColorDecorations(editor);
    applyMatchDecorations(editor);
    updateDiagnostics(editor.document);
  }

  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor((editor) => {
      if (editor) {
        applyColorDecorations(editor);
        applyMatchDecorations(editor);
        updateDiagnostics(editor.document);
      }
    }),
    vscode.window.onDidChangeVisibleTextEditors((editors) => {
      for (const editor of editors) {
        applyColorDecorations(editor);
        applyMatchDecorations(editor);
        updateDiagnostics(editor.document);
      }
    }),
    vscode.window.onDidChangeTextEditorSelection((event) => {
      applyMatchDecorations(event.textEditor);
    }),
    vscode.workspace.onDidChangeTextDocument((event) => {
      if (isAceDoc(event.document)) {
        scheduleUpdate(event.document);
      }
    }),
    vscode.workspace.onDidOpenTextDocument((doc) => {
      if (isAceDoc(doc)) {
        updateDiagnostics(doc);
        for (const editor of vscode.window.visibleTextEditors) {
          if (editor.document === doc) {
            applyColorDecorations(editor);
            applyMatchDecorations(editor);
          }
        }
      }
    }),
    vscode.workspace.onDidCloseTextDocument((doc) => {
      diagnostics.delete(doc.uri);
      analysisCache.delete(doc.uri.toString());
    }),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration('aceBlade')) {
        for (const editor of vscode.window.visibleTextEditors) {
          applyColorDecorations(editor);
          applyMatchDecorations(editor);
          updateDiagnostics(editor.document);
        }
      }
    })
  );

  // ------------------------------------------------------------------
  // Language selector
  // ------------------------------------------------------------------
  const selector = [
    { language: 'ace-blade' },
    { language: 'php' },
    { language: 'html' },
  ];

  // ------------------------------------------------------------------
  // Formatting Provider (Document + Range)
  // ------------------------------------------------------------------
  function buildFormatOptions(vscodeOptions) {
    const cfg = getConfig();
    const configuredSize = cfg.get('formatIndentSize', 4);
    return {
      indentSize: configuredSize || vscodeOptions.tabSize || 4,
      collapseBlankLines: cfg.get('formatCollapseBlankLines', true),
    };
  }

  context.subscriptions.push(
    vscode.languages.registerDocumentFormattingEditProvider(selector, {
      provideDocumentFormattingEdits(document, options) {
        if (!isAceDoc(document)) return [];
        const text = document.getText();
        const formatted = formatDocument(text, buildFormatOptions(options));
        if (formatted === text) return [];
        const fullRange = new vscode.Range(
          document.positionAt(0),
          document.positionAt(text.length)
        );
        return [vscode.TextEdit.replace(fullRange, formatted)];
      },
    })
  );

  context.subscriptions.push(
    vscode.languages.registerDocumentRangeFormattingEditProvider(selector, {
      provideDocumentRangeFormattingEdits(document, range, options) {
        if (!isAceDoc(document)) return [];
        const startLine = range.start.line;
        const endLine = range.end.line;
        const expandRange = new vscode.Range(
          new vscode.Position(startLine, 0),
          document.lineAt(endLine).range.end
        );
        const text = document.getText(expandRange);
        const opts = buildFormatOptions(options);
        const firstNonEmpty = text.split(/\r?\n/).find((l) => l.trim().length > 0) || '';
        const leading = firstNonEmpty.match(/^\s*/)[0].replace(/\t/g, ' '.repeat(opts.indentSize)).length;
        opts.baseIndent = Math.floor(leading / opts.indentSize);
        let formatted = formatDocument(text, opts);
        formatted = formatted.replace(/\r?\n$/, '');
        if (formatted === text) return [];
        return [vscode.TextEdit.replace(expandRange, formatted)];
      },
    })
  );

  // ------------------------------------------------------------------
  // Folding Range Provider
  // ------------------------------------------------------------------
  context.subscriptions.push(
    vscode.languages.registerFoldingRangeProvider(selector, {
      provideFoldingRanges(document) {
        if (!isAceDoc(document)) return [];
        const { scan, groups } = getAnalysis(document);
        const ranges = [];

        for (const group of groups) {
          if (group.open && group.close && group.close.line > group.open.line) {
            ranges.push(new vscode.FoldingRange(group.open.line, group.close.line - 1));
          }
        }

        for (const tok of scan.tokens) {
          if (tok.kind === 'comment' && tok.endLine > tok.line) {
            ranges.push(
              new vscode.FoldingRange(tok.line, tok.endLine, vscode.FoldingRangeKind.Comment)
            );
          }
        }

        return ranges;
      },
    })
  );

  // ------------------------------------------------------------------
  // Hover Documentation Provider (Directives, Components, Views, $loop->*, Echoes)
  // ------------------------------------------------------------------
  context.subscriptions.push(
    vscode.languages.registerHoverProvider(selector, {
      provideHover(document, position) {
        if (!isAceDoc(document)) return null;
        const text = document.getText();
        const offset = document.offsetAt(position);
        const { scan } = getAnalysis(document);

        // 1. Component / layout / partial path inside @component('...') etc.
        const viewRef = findViewRefAtOffset(text, offset);
        if (viewRef) {
          const viewsRoot = findViewsRoot(document);
          const md = buildViewRefMarkdown(viewRef, viewsRoot);
          const range = new vscode.Range(document.positionAt(viewRef.start), document.positionAt(viewRef.end));
          return new vscode.Hover(md, range);
        }

        // 2. Direct token match for directives (accurate, ignores strings/comments)
        for (const tok of scan.tokens) {
          if (tok.kind === 'directive' && offset >= tok.nameStart && offset <= tok.nameEnd) {
            const md = buildDirectiveMarkdown(tok.name, tok.category);
            if (md) {
              const range = new vscode.Range(document.positionAt(tok.nameStart), document.positionAt(tok.nameEnd));
              return new vscode.Hover(md, range);
            }
          }
          // Echo delimiters: {{ }}, {!! !!}, {{{ }}}
          if (tok.kind === 'echo' && ((offset >= tok.start && offset <= tok.openEnd) || (offset >= tok.closeStart && offset <= tok.end))) {
            const info = ECHO_DOCS.echo;
            const md = new vscode.MarkdownString();
            md.appendMarkdown(`**Ace Blade** · _${info.title}_\n\n`);
            md.appendCodeblock(info.signature, 'ace-blade');
            md.appendMarkdown(`\n${info.desc}\n\nCompiles to:\n`);
            md.appendCodeblock(info.php, 'php');
            const range = offset <= tok.openEnd
              ? new vscode.Range(document.positionAt(tok.start), document.positionAt(tok.openEnd))
              : new vscode.Range(document.positionAt(tok.closeStart), document.positionAt(tok.end));
            return new vscode.Hover(md, range);
          }
          if (tok.kind === 'rawEcho' && ((offset >= tok.start && offset <= tok.openEnd) || (offset >= tok.closeStart && offset <= tok.end))) {
            const info = ECHO_DOCS.rawEcho;
            const md = new vscode.MarkdownString();
            md.appendMarkdown(`**Ace Blade** · _${info.title}_\n\n`);
            md.appendCodeblock(info.signature, 'ace-blade');
            md.appendMarkdown(`\n${info.desc}\n\nCompiles to:\n`);
            md.appendCodeblock(info.php, 'php');
            const range = offset <= tok.openEnd
              ? new vscode.Range(document.positionAt(tok.start), document.positionAt(tok.openEnd))
              : new vscode.Range(document.positionAt(tok.closeStart), document.positionAt(tok.end));
            return new vscode.Hover(md, range);
          }
          if (tok.kind === 'comment' && offset >= tok.start && offset <= tok.end) {
            const info = ECHO_DOCS.comment;
            const md = new vscode.MarkdownString();
            md.appendMarkdown(`**Ace Blade** · _${info.title}_\n\n`);
            md.appendCodeblock(info.signature, 'ace-blade');
            md.appendMarkdown(`\n${info.desc}`);
            return new vscode.Hover(md, new vscode.Range(document.positionAt(tok.start), document.positionAt(tok.end)));
          }
          if (tok.kind === 'escape' && offset >= tok.start && offset <= tok.end) {
            const info = ECHO_DOCS.escape;
            const md = new vscode.MarkdownString();
            md.appendMarkdown(`**Ace Blade** · _${info.title}_\n\n`);
            md.appendCodeblock(info.signature, 'ace-blade');
            md.appendMarkdown(`\n${info.desc}`);
            return new vscode.Hover(md, new vscode.Range(document.positionAt(tok.start), document.positionAt(tok.end)));
          }
        }

        // 3. $loop->property hover docs
        const loopPropRange = document.getWordRangeAtPosition(position, /\$loop->[A-Za-z_]+/);
        if (loopPropRange) {
          const full = document.getText(loopPropRange);
          const prop = full.slice('$loop->'.length);
          const info = LOOP_PROPERTY_DOCS[prop];
          if (info) {
            const md = new vscode.MarkdownString();
            md.appendMarkdown(`**Ace Blade** · _Loop Metadata_\n\n`);
            md.appendCodeblock(`$loop->${prop}: ${info.type}`, 'php');
            md.appendMarkdown(`\n${info.desc}`);
            return new vscode.Hover(md, loopPropRange);
          }
        }

        // 4. Plain $loop variable hover doc
        const loopRange = document.getWordRangeAtPosition(position, /\$loop\b/);
        if (loopRange) {
          const md = buildDirectiveMarkdown('$loop', null);
          if (md) return new vscode.Hover(md, loopRange);
        }

        // 5. Fallback word regex (covers partial/unsaved directives)
        const wordRange = document.getWordRangeAtPosition(position, /@[A-Za-z_][A-Za-z0-9_]*/);
        if (wordRange) {
          const key = document.getText(wordRange).slice(1);
          const md = buildDirectiveMarkdown(key, null);
          if (md) return new vscode.Hover(md, wordRange);
        }

        return null;
      },
    })
  );

  // ------------------------------------------------------------------
  // Go-to-Definition for @component / @include / @extends / @layout
  // ------------------------------------------------------------------
  context.subscriptions.push(
    vscode.languages.registerDefinitionProvider(selector, {
      provideDefinition(document, position) {
        if (!isAceDoc(document)) return null;
        const offset = document.offsetAt(position);
        const viewRef = findViewRefAtOffset(document.getText(), offset);
        if (!viewRef) return null;
        const viewsRoot = findViewsRoot(document);
        const resolved = resolveViewFile(viewsRoot, viewRef.viewName);
        if (!resolved) return null;
        return new vscode.Location(vscode.Uri.file(resolved), new vscode.Position(0, 0));
      },
    })
  );

  // ------------------------------------------------------------------
  // Signature Help Provider for directive arguments
  // ------------------------------------------------------------------
  context.subscriptions.push(
    vscode.languages.registerSignatureHelpProvider(
      selector,
      {
        provideSignatureHelp(document, position) {
          if (!isAceDoc(document)) return null;
          const offset = document.offsetAt(position);
          const active = findActiveSignatureAtOffset(document.getText(), offset);
          if (!active) return null;

          const sigDef = DIRECTIVE_SIGNATURES[active.name];
          if (!sigDef) return null;

          const doc = DIRECTIVE_DOCS[active.name];
          const signature = new vscode.SignatureInformation(
            sigDef.label,
            doc ? new vscode.MarkdownString(doc.desc) : undefined
          );
          signature.parameters = sigDef.params.map(
            (p) => new vscode.ParameterInformation(p.label, new vscode.MarkdownString(p.doc))
          );

          const help = new vscode.SignatureHelp();
          help.signatures = [signature];
          help.activeSignature = 0;
          help.activeParameter = Math.min(active.activeParam, Math.max(0, signature.parameters.length - 1));
          return help;
        },
      },
      '(',
      ','
    )
  );

  // ------------------------------------------------------------------
  // Autocomplete Provider (@directives, view/component names, $loop->props)
  // ------------------------------------------------------------------
  context.subscriptions.push(
    vscode.languages.registerCompletionItemProvider(
      selector,
      {
        provideCompletionItems(document, position) {
          if (!isAceDoc(document)) return [];
          const linePrefix = document.lineAt(position).text.slice(0, position.character);

          // 1. $loop-> property completions
          const loopMatch = /\$loop->([A-Za-z_]*)$/.exec(linePrefix);
          if (loopMatch) {
            return Object.entries(LOOP_PROPERTY_DOCS).map(([prop, info]) => {
              const item = new vscode.CompletionItem(prop, vscode.CompletionItemKind.Property);
              item.detail = `ViewLoop · ${info.type}`;
              item.documentation = new vscode.MarkdownString(info.desc);
              return item;
            });
          }

          // 2. View / component name completions inside @component('...', @include('...', @extends('...'
          const viewMatch = /@(extends|layout|include|includeIf|includeWhen|includeUnless|each|component)\s*\(\s*(?:[^,]+,\s*)?['"]([^'"]*)$/.exec(linePrefix);
          if (viewMatch && VIEW_REF_DIRECTIVES.has(viewMatch[1])) {
            const viewsRoot = findViewsRoot(document);
            const directive = viewMatch[1];
            const views = listViewNames(viewsRoot);
            return views.map(({ name, file }) => {
              const item = new vscode.CompletionItem(name, vscode.CompletionItemKind.File);
              item.sortText = (directive === 'component' && name.startsWith('components/'))
                ? `0_${name}`
                : ((directive === 'extends' || directive === 'layout') && name.startsWith('layouts/'))
                  ? `0_${name}`
                  : `1_${name}`;
              item.detail = `Ace view · views/${name}.php`;
              try {
                const src = fs.readFileSync(file, 'utf8');
                const props = parseComponentProps(src);
                if (props.length > 0) {
                  const md = new vscode.MarkdownString();
                  md.appendMarkdown('**Props:**\n');
                  for (const p of props) {
                    md.appendMarkdown(`- \`$${p.name}\` (default: \`${p.defaultValue}\`)\n`);
                  }
                  item.documentation = md;
                }
              } catch (_) {
                // ignore read errors
              }
              return item;
            });
          }

          // 3. @directive completions
          const match = /@([A-Za-z_]*)$/.exec(linePrefix);
          if (!match) return [];

          const replaceRange = new vscode.Range(
            position.line,
            position.character - match[0].length,
            position.line,
            position.character
          );

          const items = [];
          for (const [name, category] of Object.entries(DIRECTIVE_CATEGORIES)) {
            const doc = DIRECTIVE_DOCS[name];
            const item = new vscode.CompletionItem(`@${name}`, vscode.CompletionItemKind.Keyword);
            item.range = replaceRange;
            item.filterText = `@${name}`;
            item.sortText = `0_${name}`;
            item.detail = `Ace · ${CATEGORY_LABELS[category] || category}`;
            if (doc) {
              const md = new vscode.MarkdownString();
              md.appendCodeblock(doc.signature, 'ace-blade');
              md.appendMarkdown(doc.desc);
              item.documentation = md;
            }
            const snippet = SNIPPET_BODIES[name];
            item.insertText = snippet ? new vscode.SnippetString(snippet) : `@${name}`;
            items.push(item);
          }

          const emptyBlockItem = new vscode.CompletionItem('@empty (block)', vscode.CompletionItemKind.Keyword);
          emptyBlockItem.range = replaceRange;
          emptyBlockItem.filterText = '@empty';
          emptyBlockItem.sortText = '0_empty_1';
          emptyBlockItem.detail = 'Ace · Control Flow';
          emptyBlockItem.insertText = new vscode.SnippetString('@empty(${1:$value})\n    $0\n@endempty');
          emptyBlockItem.documentation = new vscode.MarkdownString('Render content if the given variable is empty.');
          items.push(emptyBlockItem);

          const emptyBranchItem = new vscode.CompletionItem('@empty (forelse)', vscode.CompletionItemKind.Keyword);
          emptyBranchItem.range = replaceRange;
          emptyBranchItem.filterText = '@empty';
          emptyBranchItem.sortText = '0_empty_2';
          emptyBranchItem.detail = 'Ace · Loop';
          emptyBranchItem.insertText = '@empty';
          emptyBranchItem.documentation = new vscode.MarkdownString('Fallback branch inside a `@forelse` loop.');
          items.push(emptyBranchItem);

          return items;
        },
      },
      '@',
      '>',
      "'",
      '"',
      '/'
    )
  );

  // ------------------------------------------------------------------
  // Commands
  // ------------------------------------------------------------------
  context.subscriptions.push(
    vscode.commands.registerCommand('aceBlade.toggleColors', async () => {
      const cfg = getConfig();
      const next = !cfg.get('colorfulDirectives', true);
      await cfg.update('colorfulDirectives', next, vscode.ConfigurationTarget.Global);
      vscode.window.showInformationMessage(
        `Ace Blade: Colorful directives ${next ? 'enabled' : 'disabled'}.`
      );
    }),

    vscode.commands.registerCommand('aceBlade.format', async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;
      const doc = editor.document;
      const text = doc.getText();
      const cfg = getConfig();
      const formatted = formatDocument(text, {
        indentSize: cfg.get('formatIndentSize', 4),
        collapseBlankLines: cfg.get('formatCollapseBlankLines', true),
      });
      if (formatted === text) {
        vscode.window.showInformationMessage('Ace Blade: View is already formatted.');
        return;
      }
      const fullRange = new vscode.Range(doc.positionAt(0), doc.positionAt(text.length));
      await editor.edit((builder) => builder.replace(fullRange, formatted));
    }),

    vscode.commands.registerCommand('aceBlade.lintViews', () => {
      const folder = vscode.workspace.workspaceFolders?.[0];
      if (!folder) {
        vscode.window.showWarningMessage('Ace Blade: Open a workspace folder to run php ace view:lint.');
        return;
      }
      const root = folder.uri.fsPath;
      const aceBin = path.join(root, 'ace');
      execFile('php', [aceBin, 'view:lint', '--json'], { cwd: root }, (err, stdout) => {
        const jsonStart = stdout.indexOf('{');
        if (jsonStart === -1) {
          vscode.window.showErrorMessage(`Ace Blade view:lint failed: ${err ? err.message : stdout}`);
          return;
        }
        try {
          const report = JSON.parse(stdout.slice(jsonStart));
          if (report.errors === 0 && report.warnings === 0) {
            vscode.window.showInformationMessage(
              `Ace Blade: ${report.files} view file(s) checked — no issues found.`
            );
          } else {
            const first = report.issues[0];
            vscode.window.showWarningMessage(
              `Ace Blade: ${report.errors} error(s), ${report.warnings} warning(s) across ${report.files} file(s). First: ${first.file}:${first.line} [${first.directive}] ${first.message}`
            );
          }
        } catch (parseErr) {
          vscode.window.showErrorMessage(`Ace Blade: Could not parse lint output (${parseErr.message}).`);
        }
      });
    })
  );
}

function deactivate() {
  analysisCache.clear();
}

module.exports = { activate, deactivate };
