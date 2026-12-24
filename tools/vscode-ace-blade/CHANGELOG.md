# Changelog

## 0.2.1

- **High-contrast 12-hue color palette** across `extension.js`, `Ace Vivid Dark`, and `Ace Vivid Light` with subtle pill/underline accents so every directive category, echo delimiter, comment, escape, and `$loop` stands apart clearly.
- **Fixed `borderRadius`** placement in VS Code decoration options (moved to top-level `DecorationRenderOptions`).
- **Upgraded docs & component intelligence**:
  - Token-based hover docs covering all directives, `{{ }}`, `{!! !!}`/`{{{ }}}`, `{{-- --}}`, `@@`/`@{{`, `$loop`, and every `$loop->*` property.
  - Component, layout, and partial hover docs reading `@props([...])`, `@yield(...)`, and `@stack(...)` straight from `views/**/*.php`.
  - Added Go-to-Definition (`Ctrl+Click`) for `@component`, `@include*`, `@each`, `@extends`, and `@layout`.
  - Added Signature Help (`(` / `,`) for directive arguments.
  - Added autocomplete for `views/` component/layout names (with `@props` docs) and `$loop->` properties.
  - Added `html` language activation & provider selector (gated by Ace template detection).

## 0.2.0

- **Multi-color TextMate grammars**: split directives into 9 distinct semantic scopes (conditional, loop, layout, component, security, helper, asset, php/verbatim, debug) plus distinct scopes for `{{ }}`, `{!! !!}`/`{{{ }}}`, `$loop`, `{{-- --}}`, TODO tags, and `@@`/`@{{` escapes.
- **Full `Ace\View` directive parity**: added `@php`/`@endphp`, `@verbatim`/`@endverbatim`, `@includeFirst`, `@viteReactRefresh`, `@vite` plain, `@lang`, `{{{ }}}`, and escape sequences.
- **Fixed nested parentheses & HTML attributes**: recursive `#php-paren-content` rule keeps nested calls like `@url(route('lang.switch', ['locale' => $code]))` highlighted properly, and updated `injectionSelector` highlights directives/echoes inside HTML attribute quotes (`href="@url(...)"`, `class="@class([...])"`, `lang="{{ $locale }}"`).
- **Zero-dependency `extension.js` + `ace-engine.js`**:
  - Theme-independent colorful directive, echo, comment, escape, and `$loop` decorations (dark + light palettes, toggleable).
  - Matching opening/branch/closing directive highlighting on cursor move.
  - Smart, idempotent document & range formatter (`Shift+Alt+F`).
  - Folding ranges for all Ace block directives and multi-line comments.
  - Live diagnostics synced with `ViewLinter` rules (skipping echoes/strings to avoid false positives).
  - Hover documentation with compiled PHP previews and full `@` autocomplete.
  - Commands: Toggle Colorful Directives, Format View Template, and Lint Views.
- **Bundled themes**: added **Ace Vivid Dark** and **Ace Vivid Light**.
- **Expanded snippets** covering all Ace directives, echoes, comments, and foldable regions.
- **Improved language configuration**: added bracket pairs for `{{ }}`/`{!! !!}`/`{{-- --}}`, `colorizedBracketPairs`, `onEnterRules`, and refined `wordPattern` and indentation rules.

## 0.1.0

- Initial release.
- Injection grammar for `views/**/*.php` highlighting Ace directives, echoes, raw echoes, and comments.
- Dedicated `ace-blade` language for `.ace` and `.ace.php` files.
- Snippets for layout, control flow, components, stacks, conditional attributes, forms, and debugging.
- Smart indentation rules for block directives.
