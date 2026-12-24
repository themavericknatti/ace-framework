# Ace Blade — Views (VS Code extension)

Vibrant multi-color syntax highlighting, smart formatting, matching directive highlighting, live diagnostics, hover docs, folding, snippets, and bundled Vivid themes for **Ace PHP MVC** view templates.

## What's new in 0.2.1

- **High-contrast 12-hue color palette** — every directive category now sits far apart on the color wheel with subtle pill accents (magenta control flow, orange loops, royal blue layouts, lime components, emerald auth/security, cyan helpers, hot pink assets, warm gold-bronze `@php`/`@verbatim`, crimson `@dd`/`@dump` badge, sunburst yellow `{{ }}`, vermilion underlined `{!! !!}`, aqua-mint `$loop`).
- **Complete docs & component intelligence**:
  - Token-accurate hover docs for all 99 directives, `@empty` (both forms), `{{ }}`, `{!! !!}` / `{{{ }}}`, `{{-- --}}`, `@@`/`@{{`, `$loop`, and every `$loop->*` property.
  - Component, partial, and layout hover docs: hover `'components/alert'` or `'layouts/main'` inside `@component(...)`, `@include(...)`, `@extends(...)` to see declared `@props`, `@yield` sections, and `@stack` names.
  - **Go to Definition** (`Ctrl+Click`) on view/component names jumps straight to `views/<name>.php`.
  - **Signature Help** (`(` / `,`) shows live parameter docs inside directive calls.
  - **Smart Autocomplete** for `@directives`, `views/` component/layout names (with `@props`), and `$loop->` properties.
  - Now also activates on `html` buffers containing Ace syntax.

## Color Guide (high-contrast palette)

| Category | Dark / Light | Directives |
|----------|--------------|------------|
| Control Flow | Magenta (`#ff55ff` / `#a800b8`) | `@if`, `@elseif`, `@else`, `@endif`, `@unless`, `@isset`, `@empty(...)`, `@switch`, `@case`, `@default` |
| Loops | Orange (`#ff8a00` / `#c84b00`) | `@foreach`, `@forelse`, `@empty`, `@for`, `@while`, `@break`, `@continue` |
| Layouts & Sections | Royal Blue (`#4da6ff` / `#0050d8`) | `@extends`, `@layout`, `@section`, `@endsection`, `@yield`, `@stop`, `@show`, `@append`, `@overwrite`, `@push`, `@prepend`, `@stack`, `@once` |
| Components & Includes | Lime (`#9dff00` / `#387600`) | `@include`, `@includeIf`, `@includeFirst`, `@includeWhen`, `@includeUnless`, `@each`, `@component`, `@slot`, `@props` |
| Auth & Security | Emerald (`#00e68a` / `#007a47`) | `@auth`, `@guest`, `@can`, `@cannot`, `@canany`, `@env`, `@production`, `@csrf`, `@method`, `@session`, `@error` |
| Helpers & Attributes | Cyan (`#00e5ff` / `#006e8a`) | `@class`, `@style`, `@json`, `@checked`, `@selected`, `@disabled`, `@readonly`, `@required`, `@url`, `@lang`, `@paginate` |
| Assets & Templates | Hot Pink (`#ff4d94` / `#c20055`) | `@vite`, `@viteReactRefresh`, `@css`, `@tailwind`, `@bootstrap`, `@bootstrapCss`, `@bootstrapJs`, `@toasts`, `@template`, `@templateAsset`, `@activeTemplate` |
| PHP & Verbatim | Gold-Bronze pill (`#f0c980` / `#7a4f00`) | `@php`, `@endphp`, `@verbatim`, `@endverbatim` |
| Debug | Crimson badge (`#ff3355` / `#c40028`) | `@dd`, `@dump` |
| Escaped Echo | Sunburst Yellow (`#ffe600` / `#946200`) | `{{ ... }}` |
| Raw Unescaped Echo | Vermilion Red underlined (`#ff5232` / `#d92600`) | `{!! ... !!}`, `{{{ ... }}}` |
| Loop Metadata | Aqua-Mint italic (`#5efce8` / `#00796b`) | `$loop`, `$loop->*` |

## Install (local build)

Build the `.vsix` (zero dependencies — Python stdlib only):

```bash
python tools/vscode-ace-blade/build_vsix.py
```

Install it into VS Code:

```bash
code --install-extension tools/vscode-ace-blade/ace-blade-0.2.1.vsix --force
```

Or in VS Code: **Extensions → … → Install from VSIX…** and pick `ace-blade-0.2.1.vsix`.

Reload VS Code and open any `views/**/*.php`, `.ace`, or `.ace.php` file. Optionally switch your theme to **Ace Vivid Dark** or **Ace Vivid Light** via `Ctrl+K Ctrl+T`.

## Settings

| Setting | Default | Description |
|---------|---------|-------------|
| `aceBlade.colorfulDirectives` | `true` | Apply distinct category-based colors on top of any theme |
| `aceBlade.highlightMatchingDirectives` | `true` | Highlight matching open/branch/close directive groups |
| `aceBlade.diagnostics` | `true` | Live unbalanced directive & unclosed echo diagnostics |
| `aceBlade.formatIndentSize` | `4` | Spaces per indentation level when formatting |
| `aceBlade.formatCollapseBlankLines` | `true` | Collapse 3+ consecutive blank lines into 1 |

## Commands

- **Ace Blade: Toggle Colorful Directives**
- **Ace Blade: Format View Template**
- **Ace Blade: Lint Views (`php ace view:lint`)**
