'use strict';

/**
 * Pure, zero-dependency Ace Blade analysis, diagnostics, folding, matching,
 * documentation, and formatting engine.
 *
 * Shared by extension.js and directly testable with Node.js.
 */

const DIRECTIVE_CATEGORIES = {
  // Control flow (conditional)
  if: 'conditional',
  elseif: 'conditional',
  else: 'conditional',
  endif: 'conditional',
  unless: 'conditional',
  endunless: 'conditional',
  isset: 'conditional',
  endisset: 'conditional',
  endempty: 'conditional',
  switch: 'conditional',
  case: 'conditional',
  default: 'conditional',
  endswitch: 'conditional',

  // Loops
  foreach: 'loop',
  endforeach: 'loop',
  forelse: 'loop',
  endforelse: 'loop',
  for: 'loop',
  endfor: 'loop',
  while: 'loop',
  endwhile: 'loop',
  break: 'loop',
  continue: 'loop',

  // Layouts & sections
  extends: 'layout',
  layout: 'layout',
  section: 'layout',
  endsection: 'layout',
  stop: 'layout',
  show: 'layout',
  append: 'layout',
  overwrite: 'layout',
  yield: 'layout',
  push: 'layout',
  endpush: 'layout',
  prepend: 'layout',
  endprepend: 'layout',
  stack: 'layout',
  once: 'layout',
  endonce: 'layout',

  // Components & includes
  include: 'component',
  includeIf: 'component',
  includeFirst: 'component',
  includeWhen: 'component',
  includeUnless: 'component',
  each: 'component',
  component: 'component',
  endcomponent: 'component',
  slot: 'component',
  endslot: 'component',
  props: 'component',

  // Security, auth, validation & environment
  auth: 'security',
  endauth: 'security',
  guest: 'security',
  endguest: 'security',
  can: 'security',
  endcan: 'security',
  cannot: 'security',
  endcannot: 'security',
  canany: 'security',
  endcanany: 'security',
  env: 'security',
  endenv: 'security',
  production: 'security',
  endproduction: 'security',
  csrf: 'security',
  method: 'security',
  session: 'security',
  endsession: 'security',
  error: 'security',
  enderror: 'security',

  // Attributes & helpers
  class: 'helper',
  style: 'helper',
  json: 'helper',
  checked: 'helper',
  selected: 'helper',
  disabled: 'helper',
  readonly: 'helper',
  required: 'helper',
  url: 'helper',
  lang: 'helper',
  paginate: 'helper',

  // Assets, CSS & multi-templates
  vite: 'asset',
  viteReactRefresh: 'asset',
  css: 'asset',
  tailwind: 'asset',
  bootstrap: 'asset',
  bootstrapCss: 'asset',
  bootstrapJs: 'asset',
  toasts: 'asset',
  template: 'asset',
  endtemplate: 'asset',
  templateAsset: 'asset',
  activeTemplate: 'asset',

  // PHP & verbatim
  php: 'php',
  endphp: 'php',
  verbatim: 'php',
  endverbatim: 'php',

  // Debug
  dd: 'debug',
  dump: 'debug',
};

const DIRECTIVE_DOCS = {
  // Conditional
  if: { signature: '@if($condition) ... @endif', desc: 'Conditionally render a block of template content.', closes: '@endif', php: '<?php if ($condition): ?>' },
  elseif: { signature: '@elseif($condition)', desc: 'Additional conditional branch inside an @if or @unless block.', php: '<?php elseif ($condition): ?>' },
  else: { signature: '@else', desc: 'Fallback branch inside an @if or @unless block.', php: '<?php else: ?>' },
  endif: { signature: '@endif', desc: 'Close an @if block.', php: '<?php endif; ?>' },
  unless: { signature: '@unless($condition) ... @endunless', desc: 'Render content only when the condition is falsy.', closes: '@endunless', php: '<?php if (!($condition)): ?>' },
  endunless: { signature: '@endunless', desc: 'Close an @unless block.', php: '<?php endif; ?>' },
  isset: { signature: '@isset($var) ... @endisset', desc: 'Render content if the variable is defined and not null.', closes: '@endisset', php: '<?php if (isset($var)): ?>' },
  endisset: { signature: '@endisset', desc: 'Close an @isset block.', php: '<?php endif; ?>' },
  empty: { signature: '@empty($var) ... @endempty  OR  @empty', desc: 'With arguments: renders when variable is empty. Without arguments: fallback branch of @forelse.', closes: '@endempty', php: '<?php if (empty($var)): ?>' },
  endempty: { signature: '@endempty', desc: 'Close an @empty(...) block.', php: '<?php endif; ?>' },
  switch: { signature: '@switch($value) ... @endswitch', desc: 'Multi-branch switch statement.', closes: '@endswitch', php: '<?php switch ($value): ?>' },
  case: { signature: '@case($match)', desc: 'Case branch inside a @switch block.', php: '<?php case $match: ?>' },
  default: { signature: '@default', desc: 'Default branch inside a @switch block.', php: '<?php default: ?>' },
  endswitch: { signature: '@endswitch', desc: 'Close a @switch block.', php: '<?php endswitch; ?>' },

  // Loops
  foreach: { signature: '@foreach($items as $item) ... @endforeach', desc: 'Loop over an iterable with automatic $loop metadata.', closes: '@endforeach', php: '<?php foreach ($this->loopData() as $item): $loop = $this->nextLoop(); ?>' },
  endforeach: { signature: '@endforeach', desc: 'Close a @foreach block and restore parent $loop.', php: '<?php endforeach; $this->popLoop(); ?>' },
  forelse: { signature: '@forelse($items as $item) ... @empty ... @endforelse', desc: 'Loop over an iterable with an @empty fallback branch.', closes: '@endforelse', php: '<?php /* loop with empty fallback */ ?>' },
  endforelse: { signature: '@endforelse', desc: 'Close a @forelse block.', php: '<?php $this->popLoop(); endif; ?>' },
  for: { signature: '@for($i = 0; $i < $n; $i++) ... @endfor', desc: 'Standard PHP for loop.', closes: '@endfor', php: '<?php for (...): ?>' },
  endfor: { signature: '@endfor', desc: 'Close a @for block.', php: '<?php endfor; ?>' },
  while: { signature: '@while($condition) ... @endwhile', desc: 'Standard PHP while loop.', closes: '@endwhile', php: '<?php while ($condition): ?>' },
  endwhile: { signature: '@endwhile', desc: 'Close a @while block.', php: '<?php endwhile; ?>' },
  break: { signature: '@break  OR  @break($levels)', desc: 'Break out of the current loop or @switch block.', php: '<?php break; ?>' },
  continue: { signature: '@continue  OR  @continue($levels)', desc: 'Skip to the next iteration of the current loop.', php: '<?php continue; ?>' },

  // Layout
  extends: { signature: "@extends('layouts/main')", desc: 'Inherit a layout template (multi-template aware).', php: '<?php $this->layout($name); ?>' },
  layout: { signature: "@layout('layouts/main')", desc: 'Alias for @extends().', php: '<?php $this->layout($name); ?>' },
  section: { signature: "@section('name') ... @endsection  OR  @section('title', 'Home')", desc: 'Define a named view section (inline when given 2 arguments).', closes: '@endsection', php: '<?php $this->startSection($name); ?>' },
  endsection: { signature: '@endsection', desc: 'Close the current @section block.', php: '<?php $this->endSection(); ?>' },
  stop: { signature: '@stop', desc: 'Alias for @endsection.', php: '<?php $this->endSection(); ?>' },
  show: { signature: '@show', desc: 'Close and immediately output the current section.', php: '<?php $this->endSection(true); ?>' },
  append: { signature: '@append', desc: 'Close and append content to an existing section.', php: '<?php $this->endSectionAppend(); ?>' },
  overwrite: { signature: '@overwrite', desc: 'Close and replace an existing section.', php: '<?php $this->endSectionOverwrite(); ?>' },
  yield: { signature: "@yield('content', 'default')", desc: 'Render the contents of a named section.', php: '<?php echo $this->yieldSection($name, $default); ?>' },
  push: { signature: "@push('scripts') ... @endpush", desc: 'Append content to a named layout stack.', closes: '@endpush', php: '<?php $this->startPush($key); ?>' },
  endpush: { signature: '@endpush', desc: 'Close a @push block.', php: '<?php $this->endPush(); ?>' },
  prepend: { signature: "@prepend('styles') ... @endprepend", desc: 'Prepend content to the start of a named layout stack.', closes: '@endprepend', php: '<?php $this->startPush($key, true); ?>' },
  endprepend: { signature: '@endprepend', desc: 'Close a @prepend block.', php: '<?php $this->endPush(); ?>' },
  stack: { signature: "@stack('scripts')", desc: 'Output all content pushed/prepended to a named stack.', php: '<?php echo $this->yieldPushContent($key); ?>' },
  once: { signature: '@once ... @endonce', desc: 'Ensure the wrapped block is rendered only once per request.', closes: '@endonce', php: '<?php if ($this->shouldRenderOnce($id)): ?>' },
  endonce: { signature: '@endonce', desc: 'Close an @once block.', php: '<?php endif; ?>' },

  // Components
  include: { signature: "@include('partials/card', ['key' => $val])", desc: 'Include a partial view with scoped variables.', php: '<?php echo $this->include($view, $data); ?>' },
  includeIf: { signature: "@includeIf('partials/optional', $data)", desc: 'Include a partial only if the view file exists.', php: '<?php echo $this->includeIf($view, $data); ?>' },
  includeFirst: { signature: "@includeFirst(['custom/nav', 'nav'], $data)", desc: 'Include the first view template that exists.', php: '<?php echo $this->includeFirst($views, $data); ?>' },
  includeWhen: { signature: "@includeWhen($cond, 'partials/badge', $data)", desc: 'Include a partial when the condition is truthy.', php: '<?php echo $this->includeWhen($cond, $view, $data); ?>' },
  includeUnless: { signature: "@includeUnless($cond, 'partials/guest', $data)", desc: 'Include a partial unless the condition is truthy.', php: '<?php echo $this->includeUnless($cond, $view, $data); ?>' },
  each: { signature: "@each('partials/row', $items, 'item', 'partials/empty')", desc: 'Render a partial for every item in an iterable.', php: '<?php echo $this->renderEach($view, $items, $key, $empty); ?>' },
  component: { signature: "@component('components/alert', ['type' => 'info']) ... @endcomponent", desc: 'Render a reusable component with default $slot and named @slot blocks.', closes: '@endcomponent', php: '<?php $this->startComponent($view, $data); ?>' },
  endcomponent: { signature: '@endcomponent', desc: 'Close and render the active @component.', php: '<?php echo $this->endComponent(); ?>' },
  slot: { signature: "@slot('header') ... @endslot", desc: 'Define a named slot inside a @component block.', closes: '@endslot', php: '<?php $this->startSlot($name); ?>' },
  endslot: { signature: '@endslot', desc: 'Close the current named @slot block.', php: '<?php $this->endSlot(); ?>' },
  props: { signature: "@props(['type' => 'info', 'title' => null])", desc: 'Declare component props with default values.', php: '<?php /* assigns defaults if undefined */ ?>' },

  // Security & Auth
  auth: { signature: '@auth ... @endauth', desc: 'Render content only for authenticated users.', closes: '@endauth', php: '<?php if (!\\Ace\\Application::isGuest()): ?>' },
  endauth: { signature: '@endauth', desc: 'Close an @auth block.', php: '<?php endif; ?>' },
  guest: { signature: '@guest ... @endguest', desc: 'Render content only for guests (unauthenticated visitors).', closes: '@endguest', php: '<?php if (\\Ace\\Application::isGuest()): ?>' },
  endguest: { signature: '@endguest', desc: 'Close a @guest block.', php: '<?php endif; ?>' },
  can: { signature: "@can('update', $model) ... @endcan", desc: 'Authorization Gate check for a single ability.', closes: '@endcan', php: "<?php if (can('update', $model)): ?>" },
  endcan: { signature: '@endcan', desc: 'Close a @can block.', php: '<?php endif; ?>' },
  cannot: { signature: "@cannot('delete', $model) ... @endcannot", desc: 'Inverse authorization Gate check.', closes: '@endcannot', php: "<?php if (cannot('delete', $model)): ?>" },
  endcannot: { signature: '@endcannot', desc: 'Close a @cannot block.', php: '<?php endif; ?>' },
  canany: { signature: "@canany(['update', 'delete'], $model) ... @endcanany", desc: 'Check if user has any of the listed abilities.', closes: '@endcanany', php: '<?php if (canany(...)): ?>' },
  endcanany: { signature: '@endcanany', desc: 'Close a @canany block.', php: '<?php endif; ?>' },
  env: { signature: "@env('local', 'development') ... @endenv", desc: 'Render content only in the specified APP_ENV environment(s).', closes: '@endenv', php: '<?php if (\\Ace\\View::environment(...)): ?>' },
  endenv: { signature: '@endenv', desc: 'Close an @env block.', php: '<?php endif; ?>' },
  production: { signature: '@production ... @endproduction', desc: 'Render content only when APP_ENV is production.', closes: '@endproduction', php: "<?php if (\\Ace\\View::environment('production')): ?>" },
  endproduction: { signature: '@endproduction', desc: 'Close a @production block.', php: '<?php endif; ?>' },
  csrf: { signature: '@csrf', desc: 'Render a hidden CSRF protection token input.', php: '<?php echo csrf_field(); ?>' },
  method: { signature: "@method('PUT')", desc: 'Render a hidden HTTP method spoofing input.', php: '<?php echo method_field($method); ?>' },
  session: { signature: "@session('status') ... @endsession", desc: 'Render when a session flash key is present (exposes $value).', closes: '@endsession', php: '<?php if ($value = $session->getFlash($key)): ?>' },
  endsession: { signature: '@endsession', desc: 'Close a @session block.', php: '<?php endif; ?>' },
  error: { signature: "@error('email') ... @enderror", desc: 'Render when validation errors exist for a field (exposes $message).', closes: '@enderror', php: '<?php if ($message = \\Ace\\View::errorMessage(...)): ?>' },
  enderror: { signature: '@enderror', desc: 'Close an @error block.', php: '<?php endif; ?>' },

  // Helpers
  class: { signature: "@class(['btn', 'is-active' => $active])", desc: 'Build an escaped conditional CSS class list.', php: '<?php echo \\Ace\\View::toClass(...); ?>' },
  style: { signature: "@style(['color' => $color, 'display: none' => $hidden])", desc: 'Build an escaped conditional inline style attribute.', php: '<?php echo \\Ace\\View::toStyle(...); ?>' },
  json: { signature: '@json($data, $flags)', desc: 'Safely JSON-encode data for inline <script> usage.', php: '<?php echo \\Ace\\View::toJson(...); ?>' },
  checked: { signature: '@checked($condition)', desc: "Emit HTML `checked` attribute when condition is truthy.", php: "<?php if ($condition): echo 'checked'; endif; ?>" },
  selected: { signature: '@selected($condition)', desc: "Emit HTML `selected` attribute when condition is truthy.", php: "<?php if ($condition): echo 'selected'; endif; ?>" },
  disabled: { signature: '@disabled($condition)', desc: "Emit HTML `disabled` attribute when condition is truthy.", php: "<?php if ($condition): echo 'disabled'; endif; ?>" },
  readonly: { signature: '@readonly($condition)', desc: "Emit HTML `readonly` attribute when condition is truthy.", php: "<?php if ($condition): echo 'readonly'; endif; ?>" },
  required: { signature: '@required($condition)', desc: "Emit HTML `required` attribute when condition is truthy.", php: "<?php if ($condition): echo 'required'; endif; ?>" },
  url: { signature: "@url($pathOrRoute)", desc: 'Sanitize URL output (blocks javascript:, vbscript:, data: schemes).', php: '<?php echo \\Ace\\View::safeUrl(...); ?>' },
  lang: { signature: "@lang('home.title', ['name' => $name])", desc: 'Output a localized translation string.', php: '<?php echo trans(...); ?>' },
  paginate: { signature: '@paginate($paginator)', desc: 'Render pagination links.', php: '<?php echo paginate_links(...); ?>' },

  // Assets & templates
  vite: { signature: "@vite('resources/js/app.js')", desc: 'Inject Vite dev client or production manifest tags (CSP nonce aware).', php: '<?php echo \\Ace\\View::renderVite(...); ?>' },
  viteReactRefresh: { signature: '@viteReactRefresh', desc: 'Emit the React Fast Refresh preamble in Vite dev mode.', php: '<?php echo \\Ace\\View::renderViteReactRefresh(); ?>' },
  css: { signature: "@css  OR  @css('tailwind')", desc: 'Load the configured CSS framework (Tailwind or Bootstrap 5).', php: '<?php echo \\Ace\\View::renderCssFramework(...); ?>' },
  tailwind: { signature: '@tailwind', desc: 'Load Tailwind CSS via CDN and configure paginator.', php: '<?php echo \\Ace\\View::renderTailwind(); ?>' },
  bootstrap: { signature: '@bootstrap', desc: 'Load Bootstrap 5 CSS and JS bundle via CDN.', php: '<?php echo \\Ace\\View::renderBootstrap(); ?>' },
  bootstrapCss: { signature: '@bootstrapCss', desc: 'Load Bootstrap 5 CSS only via CDN.', php: '<?php echo \\Ace\\View::renderBootstrapCss(); ?>' },
  bootstrapJs: { signature: '@bootstrapJs', desc: 'Load Bootstrap 5 JS bundle only via CDN.', php: '<?php echo \\Ace\\View::renderBootstrapJs(); ?>' },
  toasts: { signature: '@toasts', desc: 'Render session flash toast notifications with animations.', php: '<?php echo \\Ace\\View::renderToasts(); ?>' },
  template: { signature: "@template('premium') ... @endtemplate", desc: 'Render content only when the active template matches.', closes: '@endtemplate', php: '<?php if (active_template() === $name): ?>' },
  endtemplate: { signature: '@endtemplate', desc: 'Close a @template block.', php: '<?php endif; ?>' },
  templateAsset: { signature: "@templateAsset('css/theme.css')", desc: 'Output the asset URL for the active multi-template theme.', php: '<?php echo template_asset($path); ?>' },
  activeTemplate: { signature: '@activeTemplate', desc: 'Output the name of the currently active template.', php: '<?php echo active_template(); ?>' },

  // PHP & verbatim
  php: { signature: '@php ... @endphp  OR  @php($x = 1)', desc: 'Execute raw PHP code inline or inside a block.', closes: '@endphp', php: '<?php ... ?>' },
  endphp: { signature: '@endphp', desc: 'Close a @php block.', php: '?>' },
  verbatim: { signature: '@verbatim ... @endverbatim', desc: 'Pass template content through untouched without compiling directives or echoes.', closes: '@endverbatim' },
  endverbatim: { signature: '@endverbatim', desc: 'Close a @verbatim block.' },

  // Debug
  dd: { signature: '@dd($value)', desc: 'Dump variable(s) with the interactive Ace Debug UI and halt execution.', php: '<?php dd($value); ?>' },
  dump: { signature: '@dump($value)', desc: 'Dump variable(s) with the interactive Ace Debug UI without halting.', php: '<?php dump($value); ?>' },

  // Special variable
  $loop: { signature: '$loop->index | iteration | count | remaining | first | last | even | odd | depth | parent', desc: 'Metadata object automatically available inside @foreach and @forelse loops.' },
};

const LOOP_PROPERTY_DOCS = {
  index: { type: 'int', desc: '0-based index of the current loop iteration (0, 1, 2, ...).' },
  iteration: { type: 'int', desc: '1-based counter of the current loop iteration (1, 2, 3, ...).' },
  count: { type: '?int', desc: 'Total number of items in the loop (null for non-Countable iterables).' },
  remaining: { type: '?int', desc: 'Number of iterations remaining after the current one.' },
  first: { type: 'bool', desc: '`true` on the very first iteration of the loop.' },
  last: { type: '?bool', desc: '`true` on the very last iteration of the loop (null if count unknown).' },
  even: { type: 'bool', desc: '`true` on even iterations (2nd, 4th, 6th, ...).' },
  odd: { type: 'bool', desc: '`true` on odd iterations (1st, 3rd, 5th, ...).' },
  depth: { type: 'int', desc: 'Nesting level of the current loop (1 for outer loop, 2 for nested, ...).' },
  parent: { type: '?ViewLoop', desc: 'Parent `$loop` object when inside a nested loop (null at top level).' },
};

const ECHO_DOCS = {
  echo: {
    title: 'Escaped Echo',
    signature: '{{ $expression }}',
    desc: 'Safely escapes the expression with `Ace\\View::escape()` (`htmlspecialchars` UTF-8) before outputting HTML. Supports `HtmlString`, enums, arrays/objects (JSON), scalars, and `null`.',
    php: '<?php echo \\Ace\\View::escape($expression); ?>',
  },
  rawEcho: {
    title: 'Raw Unescaped Echo',
    signature: '{!! $html !!}  OR  {{{ $html }}}',
    desc: 'Outputs the expression **without HTML escaping**. Only use for trusted HTML (such as component `$slot` or sanitized markup) to avoid XSS vulnerabilities.',
    php: '<?php echo $html; ?>',
  },
  comment: {
    title: 'Ace Template Comment',
    signature: '{{-- comment --}}',
    desc: 'Stripped completely during template compilation — never sent to the browser HTML output.',
  },
  escape: {
    title: 'Escaped Ace Syntax',
    signature: '@@directive  OR  @{{ expr }}',
    desc: 'Prevents the Ace compiler from parsing a directive or mustache echo (useful for Vue, Alpine, or literal `@` text).',
  },
};

const DIRECTIVE_SIGNATURES = {
  extends: { label: "@extends('layout')", params: [{ label: "'layout'", doc: "Layout view path relative to `views/` (e.g. `'layouts/main'`)." }] },
  layout: { label: "@layout('layout')", params: [{ label: "'layout'", doc: "Alias for `@extends()`. Path relative to `views/`." }] },
  section: { label: "@section('name', [$content])", params: [{ label: "'name'", doc: 'Section identifier yielded by `@yield()`.' }, { label: '$content', doc: 'Optional inline content. Omit to open a block closed by `@endsection`.' }] },
  yield: { label: "@yield('name', $default = '')", params: [{ label: "'name'", doc: 'Section name to render.' }, { label: "$default = ''", doc: 'Optional fallback content when section is not defined.' }] },
  push: { label: "@push('stack')", params: [{ label: "'stack'", doc: "Target stack name rendered with `@stack('stack')`." }] },
  prepend: { label: "@prepend('stack')", params: [{ label: "'stack'", doc: 'Target stack name to prepend content to.' }] },
  stack: { label: "@stack('stack')", params: [{ label: "'stack'", doc: 'Stack name to output.' }] },
  include: { label: "@include('view', $data = [])", params: [{ label: "'view'", doc: "View path relative to `views/` (e.g. `'partials/card'`)." }, { label: '$data = []', doc: 'Optional extra variables merged into current scope.' }] },
  includeIf: { label: "@includeIf('view', $data = [])", params: [{ label: "'view'", doc: 'View path included only if the file exists.' }, { label: '$data = []', doc: 'Optional extra variables.' }] },
  includeFirst: { label: "@includeFirst(['a', 'b'], $data = [])", params: [{ label: "['a', 'b']", doc: 'Ordered list of candidate view names.' }, { label: '$data = []', doc: 'Optional extra variables.' }] },
  includeWhen: { label: "@includeWhen($condition, 'view', $data = [])", params: [{ label: '$condition', doc: 'Boolean expression controlling inclusion.' }, { label: "'view'", doc: 'View path to include when true.' }, { label: '$data = []', doc: 'Optional extra variables.' }] },
  includeUnless: { label: "@includeUnless($condition, 'view', $data = [])", params: [{ label: '$condition', doc: 'Boolean expression (includes when false).' }, { label: "'view'", doc: 'View path to include when false.' }, { label: '$data = []', doc: 'Optional extra variables.' }] },
  each: { label: "@each('view', $items, 'item', $emptyView = null)", params: [{ label: "'view'", doc: 'Partial view rendered per item.' }, { label: '$items', doc: 'Iterable collection to loop over.' }, { label: "'item'", doc: 'Variable name passed into the partial.' }, { label: '$emptyView = null', doc: 'Optional partial rendered when `$items` is empty.' }] },
  component: { label: "@component('components/name', $props = [])", params: [{ label: "'components/name'", doc: "Component view path under `views/` (e.g. `'components/alert'`)." }, { label: '$props = []', doc: 'Associative array of props matching the component `@props([...])`.' }] },
  slot: { label: "@slot('name')", params: [{ label: "'name'", doc: 'Named slot variable exposed inside the component.' }] },
  props: { label: "@props(['prop' => $default])", params: [{ label: "['prop' => $default]", doc: 'Map of prop names to default values when omitted by the caller.' }] },
  can: { label: "@can('ability', $model)", params: [{ label: "'ability'", doc: 'Policy or Gate ability name.' }, { label: '$model', doc: 'Optional model or class target.' }] },
  cannot: { label: "@cannot('ability', $model)", params: [{ label: "'ability'", doc: 'Policy or Gate ability name.' }, { label: '$model', doc: 'Optional model or class target.' }] },
  canany: { label: "@canany(['a', 'b'], $model)", params: [{ label: "['a', 'b']", doc: 'List of abilities (passes if any is allowed).' }, { label: '$model', doc: 'Optional model or class target.' }] },
  env: { label: "@env('local', ...)", params: [{ label: "'local', ...", doc: 'One or more APP_ENV names to match.' }] },
  session: { label: "@session('key')", params: [{ label: "'key'", doc: 'Session flash key. Sets `$value` inside the block.' }] },
  error: { label: "@error('field')", params: [{ label: "'field'", doc: 'Validation field name (supports dot notation). Sets `$message`.' }] },
  class: { label: "@class(['base', 'active' => $cond])", params: [{ label: "['base', ...]", doc: 'Array of class names or `class => bool` conditions.' }] },
  style: { label: "@style(['color' => $val, 'display: none' => $cond])", params: [{ label: "['prop' => $val]", doc: 'Array of CSS declarations or `decl => bool` conditions.' }] },
  json: { label: '@json($value, $flags = 0)', params: [{ label: '$value', doc: 'Data to safely JSON-encode for `<script>` blocks.' }, { label: '$flags = 0', doc: 'Optional extra `json_encode` flags.' }] },
  lang: { label: "@lang('file.key', $replace = [])", params: [{ label: "'file.key'", doc: 'Translation key in `lang/{locale}/`.' }, { label: '$replace = []', doc: 'Optional placeholder replacements.' }] },
  url: { label: '@url($pathOrRoute)', params: [{ label: '$pathOrRoute', doc: 'URL string sanitized against `javascript:`/`vbscript:`/`data:`.' }] },
  paginate: { label: '@paginate($paginator)', params: [{ label: '$paginator', doc: 'Paginator instance to render navigation links for.' }] },
  vite: { label: '@vite(...$entrypoints)', params: [{ label: '...$entrypoints', doc: 'One or more asset entry paths or an array of entries.' }] },
  css: { label: "@css('tailwind' | 'bootstrap')", params: [{ label: "'tailwind' | 'bootstrap'", doc: 'Optional framework override (defaults to `CSS_FRAMEWORK` env).' }] },
  template: { label: "@template('name')", params: [{ label: "'name'", doc: 'Template identifier compared against `active_template()`.' }] },
  templateAsset: { label: "@templateAsset('path')", params: [{ label: "'path'", doc: 'Asset path inside the active template folder.' }] },
  method: { label: "@method('PUT')", params: [{ label: "'PUT'", doc: 'HTTP method (`PUT`, `PATCH`, `DELETE`).' }] },
};

const VIEW_REF_DIRECTIVES = new Set([
  'extends', 'layout', 'include', 'includeIf', 'includeFirst',
  'includeWhen', 'includeUnless', 'each', 'component',
]);

/**
 * Extract `@props([...])` declarations from a component template file.
 * Returns array of `{ name, defaultValue }`.
 */
function parseComponentProps(source) {
  const idx = source.search(/(?<![A-Za-z0-9_@])@props\s*\(/);
  if (idx === -1) return [];
  const parenPos = source.indexOf('(', idx);
  const parsed = parseParenthesized(source, parenPos);
  if (!parsed) return [];
  const inner = parsed.args.trim();
  if (!inner.startsWith('[')) return [];
  const bracketContent = inner.slice(1, inner.lastIndexOf(']'));
  const entries = splitArguments(bracketContent);
  const props = [];
  for (const entry of entries) {
    if (!entry) continue;
    const arrowIdx = entry.indexOf('=>');
    if (arrowIdx !== -1) {
      const rawName = entry.slice(0, arrowIdx).trim().replace(/^['"]|['"]$/g, '');
      const defaultValue = entry.slice(arrowIdx + 2).trim();
      if (rawName) props.push({ name: rawName, defaultValue });
    } else {
      const rawName = entry.trim().replace(/^['"]|['"]$/g, '');
      if (rawName) props.push({ name: rawName, defaultValue: 'null' });
    }
  }
  return props;
}

/**
 * Find view/component string literal references like `@component('components/alert')`
 * or `@includeFirst(['a', 'b'])` at a given document offset.
 */
function findViewRefAtOffset(text, offset) {
  const { tokens } = scanDocument(text);
  for (const tok of tokens) {
    if (tok.kind !== 'directive' || !VIEW_REF_DIRECTIVES.has(tok.name) || !tok.hasParen) {
      continue;
    }
    if (offset < tok.start || offset > tok.end) {
      continue;
    }
    const argSlice = text.slice(tok.nameEnd, tok.end);
    const strRe = /(['"])([^'"]+)\1/g;
    let m;
    while ((m = strRe.exec(argSlice)) !== null) {
      const strStart = tok.nameEnd + m.index + 1;
      const strEnd = strStart + m[2].length;
      if (offset >= strStart - 1 && offset <= strEnd + 1) {
        return {
          directive: tok.name,
          viewName: m[2],
          start: strStart,
          end: strEnd,
        };
      }
    }
  }
  return null;
}

/**
 * Extract the active call signature (`@component(...)`) and parameter index at offset.
 */
function findActiveSignatureAtOffset(text, offset) {
  let i = offset - 1;
  let parenDepth = 0;
  let bracketDepth = 0;
  let braceDepth = 0;
  let activeParam = 0;

  while (i >= 0) {
    const ch = text[i];
    if (ch === ')') {
      parenDepth++;
      i--;
      continue;
    }
    if (ch === ']') {
      bracketDepth++;
      i--;
      continue;
    }
    if (ch === '}') {
      braceDepth++;
      i--;
      continue;
    }
    if (ch === '[') {
      if (bracketDepth > 0) bracketDepth--;
      i--;
      continue;
    }
    if (ch === '{') {
      if (braceDepth > 0) braceDepth--;
      i--;
      continue;
    }
    if (ch === ',' && parenDepth === 0 && bracketDepth === 0 && braceDepth === 0) {
      activeParam++;
      i--;
      continue;
    }
    if (ch === '(') {
      if (parenDepth > 0) {
        parenDepth--;
        i--;
        continue;
      }
      // Found enclosing opening paren; read preceding @directive
      let j = i - 1;
      while (j >= 0 && (text[j] === ' ' || text[j] === '\t')) j--;
      const nameEnd = j + 1;
      while (j >= 0 && isIdentChar(text[j])) j--;
      if (j >= 0 && text[j] === '@' && (j === 0 || !isIdentChar(text[j - 1]))) {
        const name = text.slice(j + 1, nameEnd);
        if (Object.prototype.hasOwnProperty.call(DIRECTIVE_SIGNATURES, name)) {
          return { name, activeParam };
        }
      }
      return null;
    }
    if (ch === '\n' && parenDepth === 0 && bracketDepth === 0 && braceDepth === 0) {
      // Allow multi-line directive calls inside small lookback window
      if (offset - i > 400) return null;
    }
    i--;
  }
  return null;
}

const OPEN_DIRECTIVES = {
  if: 'endif',
  unless: 'endunless',
  isset: 'endisset',
  empty: 'endempty',
  auth: 'endauth',
  guest: 'endguest',
  can: 'endcan',
  cannot: 'endcannot',
  canany: 'endcanany',
  env: 'endenv',
  production: 'endproduction',
  foreach: 'endforeach',
  forelse: 'endforelse',
  for: 'endfor',
  while: 'endwhile',
  switch: 'endswitch',
  section: 'endsection',
  component: 'endcomponent',
  slot: 'endslot',
  push: 'endpush',
  prepend: 'endprepend',
  once: 'endonce',
  error: 'enderror',
  session: 'endsession',
  template: 'endtemplate',
};

const CLOSE_DIRECTIVES = {
  endif: 'if',
  endunless: 'unless',
  endisset: 'isset',
  endempty: 'empty',
  endauth: 'auth',
  endguest: 'guest',
  endcan: 'can',
  endcannot: 'can',
  endcanany: 'can',
  endenv: 'env',
  endproduction: 'production',
  endforeach: 'foreach',
  endforelse: 'forelse',
  endfor: 'for',
  endwhile: 'while',
  endswitch: 'switch',
  endsection: 'section',
  stop: 'section',
  show: 'section',
  append: 'section',
  overwrite: 'section',
  endcomponent: 'component',
  endslot: 'slot',
  endpush: 'push',
  endprepend: 'push',
  endonce: 'once',
  enderror: 'error',
  endsession: 'session',
  endtemplate: 'template',
};

const ACE_DETECT_RE = /@(?:extends|layout|section|yield|include(?:If|First|When|Unless)?|foreach|forelse|unless|component|slot|props|push|prepend|stack|once|csrf|method|error|session|class|style|json|checked|selected|disabled|readonly|required|toasts|tailwind|bootstrap(?:Css|Js)?|css|vite(?:ReactRefresh)?|activeTemplate|templateAsset|template|can(?:not|any)?|auth|guest|production|dd|dump|end(?:if|foreach|forelse|unless|section|component|slot|push|prepend|once|auth|guest|can|cannot|canany|env|production|error|session|template|php|verbatim))(?![A-Za-z0-9_])|\{\{--|\{!!|\{\{\s*[\$'"\\a-zA-Z0-9_(]/;

function isAceTemplate(text, filePath = '', languageId = '') {
  if (languageId === 'ace-blade') {
    return true;
  }
  const normalized = String(filePath || '').replace(/\\/g, '/').toLowerCase();
  if (normalized.endsWith('.ace') || normalized.endsWith('.ace.php')) {
    return true;
  }
  if (/(^|\/)views\//.test(normalized) && normalized.endsWith('.php')) {
    return true;
  }
  if (languageId === 'php' || languageId === 'html') {
    return ACE_DETECT_RE.test(text);
  }
  return false;
}

function getDirectiveCategory(name, hasParen) {
  if (name === 'empty') {
    return hasParen ? 'conditional' : 'loop';
  }
  return DIRECTIVE_CATEGORIES[name] || null;
}

function isIdentChar(ch) {
  if (!ch) return false;
  const c = ch.charCodeAt(0);
  return (
    (c >= 65 && c <= 90) || // A-Z
    (c >= 97 && c <= 122) || // a-z
    (c >= 48 && c <= 57) || // 0-9
    c === 95 // _
  );
}

function isIdentStart(ch) {
  if (!ch) return false;
  const c = ch.charCodeAt(0);
  return (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95;
}

function parseParenthesized(content, openPos) {
  const len = content.length;
  if (content[openPos] !== '(') return null;

  let depth = 0;
  let quote = null;
  for (let i = openPos; i < len; i++) {
    const ch = content[i];
    if (quote !== null) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '(') {
      depth++;
      continue;
    }
    if (ch === ')') {
      depth--;
      if (depth === 0) {
        return {
          args: content.slice(openPos + 1, i),
          end: i + 1,
          closePos: i,
        };
      }
    }
  }
  return null;
}

function findEchoEnd(content, startPos, closing) {
  const len = content.length;
  const closingLen = closing.length;
  let quote = null;
  let depth = 0;

  for (let i = startPos; i < len; i++) {
    const ch = content[i];
    if (quote !== null) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (closing === '}}') {
      if (ch === '{') {
        depth++;
        continue;
      }
      if (ch === '}') {
        if (depth > 0) {
          depth--;
          continue;
        }
        if (content.startsWith('}}', i)) {
          return i;
        }
      }
    } else if (content.startsWith(closing, i)) {
      return i;
    }
  }
  return -1;
}

function splitArguments(args) {
  const parts = [];
  let current = '';
  const len = args.length;
  let depth = 0;
  let quote = null;

  for (let i = 0; i < len; i++) {
    const ch = args[i];
    if (quote !== null) {
      current += ch;
      if (ch === '\\' && i + 1 < len) {
        current += args[++i];
        continue;
      }
      if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') {
      depth++;
      current += ch;
      continue;
    }
    if (ch === ')' || ch === ']' || ch === '}') {
      depth--;
      current += ch;
      continue;
    }
    if (ch === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }

  if (current.trim() !== '' || parts.length > 0) {
    parts.push(current.trim());
  }
  return parts;
}

function countNewlines(text, from, to) {
  let count = 0;
  for (let i = from; i < to; i++) {
    if (text.charCodeAt(i) === 10) count++;
  }
  return count;
}

function findLoopVariables(text, from, to, out) {
  let quote = null;
  for (let i = from; i < to; i++) {
    const ch = text[i];
    if (quote !== null) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '$' && text.startsWith('$loop', i)) {
      const after = text[i + 5];
      if (!isIdentChar(after)) {
        out.push({ start: i, end: i + 5 });
        i += 4;
      }
    }
  }
}

/**
 * Scan an Ace template document into categorized tokens and issues.
 */
function scanDocument(text) {
  const tokens = [];
  const loopVars = [];
  const unclosedIssues = [];
  const len = text.length;
  let i = 0;
  let line = 0;

  while (i < len) {
    const ch = text[i];

    // Blade comment: {{-- ... --}}
    if (ch === '{' && text.startsWith('{{--', i)) {
      const endIdx = text.indexOf('--}}', i + 4);
      if (endIdx === -1) {
        unclosedIssues.push({ line, start: i, end: Math.min(len, i + 4), directive: '{{--', message: 'Unclosed view comment (missing --}}).', severity: 'error' });
        tokens.push({ kind: 'comment', start: i, end: len, line, endLine: line + countNewlines(text, i, len) });
        break;
      }
      const end = endIdx + 4;
      const endLine = line + countNewlines(text, i, end);
      tokens.push({ kind: 'comment', start: i, end, line, endLine });
      line = endLine;
      i = end;
      continue;
    }

    // HTML comment: <!-- ... -->
    if (ch === '<' && text.startsWith('<!--', i)) {
      const endIdx = text.indexOf('-->', i + 4);
      if (endIdx === -1) {
        break;
      }
      const end = endIdx + 3;
      line += countNewlines(text, i, end);
      i = end;
      continue;
    }

    // Raw PHP block: <?php ... ?> or <?= ... ?>
    if (ch === '<') {
      let openLen = 0;
      if (text.startsWith('<?php', i)) openLen = 5;
      else if (text.startsWith('<?=', i)) openLen = 3;
      if (openLen > 0) {
        const endIdx = text.indexOf('?>', i + openLen);
        if (endIdx === -1) {
          findLoopVariables(text, i + openLen, len, loopVars);
          break;
        }
        const end = endIdx + 2;
        findLoopVariables(text, i + openLen, endIdx, loopVars);
        line += countNewlines(text, i, end);
        i = end;
        continue;
      }
    }

    // Escaped echo: @{{
    if (ch === '@' && text.startsWith('@{{', i)) {
      tokens.push({ kind: 'escape', start: i, end: i + 3, line });
      i += 3;
      continue;
    }

    // Escaped directive: @@...
    if (ch === '@' && text[i + 1] === '@') {
      let j = i + 2;
      while (j < len && isIdentChar(text[j])) j++;
      tokens.push({ kind: 'escape', start: i, end: j, line });
      i = j;
      continue;
    }

    // Raw echo: {!! ... !!}
    if (ch === '{' && text.startsWith('{!!', i)) {
      const endIdx = findEchoEnd(text, i + 3, '!!}');
      if (endIdx === -1) {
        unclosedIssues.push({ line, start: i, end: Math.min(len, i + 3), directive: '{!!', message: 'Unclosed raw echo (missing !!}).', severity: 'error' });
        i += 3;
        continue;
      }
      const end = endIdx + 3;
      const endLine = line + countNewlines(text, i, end);
      tokens.push({ kind: 'rawEcho', start: i, end, openEnd: i + 3, closeStart: endIdx, line, endLine });
      findLoopVariables(text, i + 3, endIdx, loopVars);
      line = endLine;
      i = end;
      continue;
    }

    // Legacy triple raw echo: {{{ ... }}}
    if (ch === '{' && text.startsWith('{{{', i)) {
      const endIdx = findEchoEnd(text, i + 3, '}}}');
      if (endIdx === -1) {
        unclosedIssues.push({ line, start: i, end: Math.min(len, i + 3), directive: '{{{', message: 'Unclosed legacy raw echo (missing }}}).', severity: 'error' });
        i += 3;
        continue;
      }
      const end = endIdx + 3;
      const endLine = line + countNewlines(text, i, end);
      tokens.push({ kind: 'rawEcho', start: i, end, openEnd: i + 3, closeStart: endIdx, line, endLine });
      findLoopVariables(text, i + 3, endIdx, loopVars);
      line = endLine;
      i = end;
      continue;
    }

    // Escaped echo: {{ ... }}
    if (ch === '{' && text.startsWith('{{', i)) {
      const endIdx = findEchoEnd(text, i + 2, '}}');
      if (endIdx === -1) {
        unclosedIssues.push({ line, start: i, end: Math.min(len, i + 2), directive: '{{', message: 'Unclosed echo expression (missing }}).', severity: 'error' });
        i += 2;
        continue;
      }
      const end = endIdx + 2;
      const endLine = line + countNewlines(text, i, end);
      tokens.push({ kind: 'echo', start: i, end, openEnd: i + 2, closeStart: endIdx, line, endLine });
      findLoopVariables(text, i + 2, endIdx, loopVars);
      line = endLine;
      i = end;
      continue;
    }

    if (ch === '\n') {
      line++;
      i++;
      continue;
    }

    if (ch !== '@') {
      i++;
      continue;
    }

    // Guard against email addresses / identifiers like user@if
    if (i > 0 && isIdentChar(text[i - 1])) {
      i++;
      continue;
    }

    if (!isIdentStart(text[i + 1])) {
      i++;
      continue;
    }

    let j = i + 1;
    while (j < len && isIdentChar(text[j])) j++;
    const name = text.slice(i + 1, j);
    const directiveLine = line;

    // @verbatim ... @endverbatim
    if (name === 'verbatim') {
      tokens.push({
        kind: 'directive',
        name: 'verbatim',
        category: 'php',
        start: i,
        end: j,
        nameStart: i,
        nameEnd: j,
        hasParen: false,
        args: null,
        line: directiveLine,
      });
      const endMatch = /(?<![A-Za-z0-9_@])@endverbatim\b/.exec(text.slice(j));
      if (!endMatch) {
        unclosedIssues.push({ line: directiveLine, start: i, end: j, directive: '@verbatim', message: 'Unclosed @verbatim block (missing @endverbatim).', severity: 'error' });
        break;
      }
      const endPos = j + endMatch.index;
      const endLine = line + countNewlines(text, i, endPos);
      tokens.push({
        kind: 'directive',
        name: 'endverbatim',
        category: 'php',
        start: endPos,
        end: endPos + 12,
        nameStart: endPos,
        nameEnd: endPos + 12,
        hasParen: false,
        args: null,
        line: endLine,
      });
      line = endLine;
      i = endPos + 12;
      continue;
    }

    // @php(...) or @php ... @endphp
    if (name === 'php') {
      let k = j;
      while (k < len && (text[k] === ' ' || text[k] === '\t' || text[k] === '\r' || text[k] === '\n')) k++;
      if (text[k] === '(') {
        const parsed = parseParenthesized(text, k);
        if (parsed) {
          findLoopVariables(text, k + 1, parsed.closePos, loopVars);
          tokens.push({
            kind: 'directive',
            name: 'php',
            category: 'php',
            start: i,
            end: parsed.end,
            nameStart: i,
            nameEnd: j,
            hasParen: true,
            args: parsed.args.trim(),
            line: directiveLine,
            endLine: line + countNewlines(text, i, parsed.end),
          });
          line += countNewlines(text, i, parsed.end);
          i = parsed.end;
          continue;
        }
      }
      tokens.push({
        kind: 'directive',
        name: 'php',
        category: 'php',
        start: i,
        end: j,
        nameStart: i,
        nameEnd: j,
        hasParen: false,
        args: null,
        line: directiveLine,
      });
      const endMatch = /(?<![A-Za-z0-9_@])@endphp\b/.exec(text.slice(j));
      if (!endMatch) {
        unclosedIssues.push({ line: directiveLine, start: i, end: j, directive: '@php', message: 'Unclosed @php block (missing @endphp).', severity: 'error' });
        break;
      }
      const endPos = j + endMatch.index;
      findLoopVariables(text, j, endPos, loopVars);
      const endLine = line + countNewlines(text, i, endPos);
      tokens.push({
        kind: 'directive',
        name: 'endphp',
        category: 'php',
        start: endPos,
        end: endPos + 7,
        nameStart: endPos,
        nameEnd: endPos + 7,
        hasParen: false,
        args: null,
        line: endLine,
      });
      line = endLine;
      i = endPos + 7;
      continue;
    }

    // Check optional parenthesized argument list (only allow whitespace on same/next line for known directives)
    let k = j;
    while (k < len && (text[k] === ' ' || text[k] === '\t')) k++;
    let hasParen = text[k] === '(';
    let args = null;
    let advance = j;
    let parsed = null;

    if (hasParen && (Object.prototype.hasOwnProperty.call(DIRECTIVE_CATEGORIES, name) || name === 'empty')) {
      parsed = parseParenthesized(text, k);
      if (parsed) {
        args = parsed.args.trim();
        advance = parsed.end;
      }
    } else if (hasParen) {
      hasParen = false;
    }

    const category = getDirectiveCategory(name, hasParen);
    if (category !== null) {
      if (parsed) {
        findLoopVariables(text, k + 1, parsed.closePos, loopVars);
      }
      const endLine = line + countNewlines(text, i, advance);
      tokens.push({
        kind: 'directive',
        name,
        category,
        start: i,
        end: advance,
        nameStart: i,
        nameEnd: j,
        hasParen,
        args,
        line: directiveLine,
        endLine,
      });
      line = endLine;
      i = advance;
      continue;
    }

    // Unknown @word (CSS @media, Alpine @click, etc.) passes through untouched
    i = j;
  }

  return { tokens, loopVars, unclosedIssues };
}

function getBlockType(name) {
  if (name === 'can' || name === 'cannot' || name === 'canany') return 'can';
  if (name === 'push' || name === 'prepend') return 'push';
  return name;
}

function getExpectedCloser(name) {
  const type = getBlockType(name);
  if (type === 'can') return 'endcan';
  if (type === 'push') return 'endpush';
  return OPEN_DIRECTIVES[name];
}

/**
 * Analyze directives into diagnostics AND paired block groups (for matching & folding).
 */
function analyzeDocument(text) {
  const scan = scanDocument(text);
  const issues = [...scan.unclosedIssues];
  const groups = [];
  const stack = [];
  let extendsLine = null;

  const pushIssue = (tok, message, severity = 'error') => {
    issues.push({
      line: tok.line,
      start: tok.nameStart,
      end: tok.nameEnd,
      directive: '@' + tok.name,
      message,
      severity,
    });
  };

  for (const tok of scan.tokens) {
    if (tok.kind !== 'directive') continue;
    const { name, hasParen, args, line } = tok;

    // @php ... @endphp and @verbatim ... @endverbatim are already paired by scanDocument
    if (name === 'php' && !hasParen) {
      stack.push({ type: 'php', directive: 'php', line, closes: 'endphp', hasEmpty: false, group: { type: 'php', members: [tok], open: tok, close: null } });
      continue;
    }
    if (name === 'endphp') {
      const top = stack[stack.length - 1];
      if (top && top.type === 'php') {
        stack.pop();
        top.group.close = tok;
        top.group.members.push(tok);
        groups.push(top.group);
      }
      continue;
    }
    if (name === 'verbatim') {
      stack.push({ type: 'verbatim', directive: 'verbatim', line, closes: 'endverbatim', hasEmpty: false, group: { type: 'verbatim', members: [tok], open: tok, close: null } });
      continue;
    }
    if (name === 'endverbatim') {
      const top = stack[stack.length - 1];
      if (top && top.type === 'verbatim') {
        stack.pop();
        top.group.close = tok;
        top.group.members.push(tok);
        groups.push(top.group);
      }
      continue;
    }

    // @section: 2+ args is inline
    if (name === 'section') {
      if (!hasParen || !args) {
        pushIssue(tok, '@section requires a section name.');
        continue;
      }
      const parts = splitArguments(args);
      if (parts.length === 1) {
        stack.push({
          type: 'section',
          directive: 'section',
          line,
          closes: 'endsection',
          hasEmpty: false,
          group: { type: 'section', members: [tok], open: tok, close: null },
        });
      }
      continue;
    }

    // @empty without parens is @forelse fallback branch
    if (name === 'empty' && !hasParen) {
      const top = stack[stack.length - 1];
      if (!top || top.type !== 'forelse') {
        pushIssue(tok, '@empty without arguments is only valid inside @forelse.');
        continue;
      }
      top.hasEmpty = true;
      top.group.members.push(tok);
      continue;
    }

    if (name === 'extends' || name === 'layout') {
      if (extendsLine !== null) {
        pushIssue(tok, `Duplicate @${name} directive (first declared on line ${extendsLine + 1}).`, 'warning');
      } else {
        extendsLine = line;
      }
      continue;
    }

    if (Object.prototype.hasOwnProperty.call(OPEN_DIRECTIVES, name)) {
      const type = getBlockType(name);
      stack.push({
        type,
        directive: name,
        line,
        closes: getExpectedCloser(name),
        hasEmpty: false,
        group: { type, members: [tok], open: tok, close: null },
      });
      continue;
    }

    if (Object.prototype.hasOwnProperty.call(CLOSE_DIRECTIVES, name)) {
      const expected = CLOSE_DIRECTIVES[name];
      if (stack.length === 0) {
        pushIssue(tok, `Unexpected @${name}: no matching block is open.`);
        continue;
      }

      const top = stack[stack.length - 1];
      if (top.type === expected) {
        if (top.type === 'forelse' && !top.hasEmpty) {
          pushIssue(tok, `@forelse block opened on line ${top.line + 1} has no @empty section.`, 'warning');
        }
        stack.pop();
        top.group.close = tok;
        top.group.members.push(tok);
        groups.push(top.group);
        continue;
      }

      let found = -1;
      for (let p = stack.length - 1; p >= 0; p--) {
        if (stack[p].type === expected) {
          found = p;
          break;
        }
      }
      if (found === -1) {
        pushIssue(tok, `Unexpected @${name}: @${top.directive} opened on line ${top.line + 1} is still open.`);
        continue;
      }

      while (stack.length - 1 > found) {
        const inner = stack.pop();
        issues.push({
          line: inner.line,
          start: inner.group.open.nameStart,
          end: inner.group.open.nameEnd,
          directive: '@' + inner.directive,
          message: `Unclosed @${inner.directive} block (expected @${inner.closes}).`,
          severity: 'error',
        });
      }
      const matched = stack.pop();
      matched.group.close = tok;
      matched.group.members.push(tok);
      groups.push(matched.group);
      continue;
    }

    if (name === 'else' || name === 'elseif') {
      const top = stack[stack.length - 1];
      if (!top || (top.type !== 'if' && top.type !== 'unless')) {
        pushIssue(tok, `@${name} must be inside an @if or @unless block.`);
        continue;
      }
      top.group.members.push(tok);
      continue;
    }

    if (name === 'case' || name === 'default') {
      const top = stack[stack.length - 1];
      if (!top || top.type !== 'switch') {
        pushIssue(tok, `@${name} must be inside a @switch block.`);
        continue;
      }
      top.group.members.push(tok);
      continue;
    }

    if (name === 'break' || name === 'continue') {
      const insideLoopOrSwitch = stack.some((f) => ['foreach', 'forelse', 'for', 'while', 'switch'].includes(f.type));
      if (!insideLoopOrSwitch) {
        pushIssue(tok, `@${name} used outside a loop or @switch block.`, 'warning');
      }
    }
  }

  for (const open of stack) {
    issues.push({
      line: open.line,
      start: open.group.open.nameStart,
      end: open.group.open.nameEnd,
      directive: '@' + open.directive,
      message: `Unclosed @${open.directive} block (expected @${open.closes}).`,
      severity: 'error',
    });
  }

  issues.sort((a, b) => a.line - b.line || a.start - b.start);

  return { scan, issues, groups };
}

// ============================================================================
// Smart Ace Blade + HTML Formatter
// ============================================================================

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta',
  'param', 'source', 'track', 'wbr',
  // SVG leaf/primitive tags commonly written without closing tags
  'path', 'circle', 'rect', 'line', 'ellipse', 'polygon', 'polyline', 'stop', 'use', 'animate', 'set',
]);

const RAW_PRESERVE_TAGS = new Set(['pre', 'textarea']);
const RAW_SHIFT_TAGS = new Set(['script', 'style']);

function leadingSpaces(line) {
  let count = 0;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === ' ') count++;
    else if (line[i] === '\t') count += 4;
    else break;
  }
  return count;
}

function stripAceEchoesAndQuotes(str) {
  // Replace {{-- ... --}}, {!! ... !!}, {{{ ... }}}, {{ ... }} and quoted strings
  // with spaces so HTML tag scanning never mistakes PHP -> or < comparisons for tags.
  let out = '';
  let i = 0;
  const len = str.length;
  while (i < len) {
    if (str.startsWith('{{--', i)) {
      const end = str.indexOf('--}}', i + 4);
      if (end === -1) return out;
      i = end + 4;
      continue;
    }
    if (str.startsWith('{!!', i)) {
      const end = findEchoEnd(str, i + 3, '!!}');
      if (end === -1) return out;
      i = end + 3;
      continue;
    }
    if (str.startsWith('{{{', i)) {
      const end = findEchoEnd(str, i + 3, '}}}');
      if (end === -1) return out;
      i = end + 3;
      continue;
    }
    if (str.startsWith('{{', i)) {
      const end = findEchoEnd(str, i + 2, '}}');
      if (end === -1) return out;
      i = end + 2;
      continue;
    }
    if (str.startsWith('<?php', i) || str.startsWith('<?=', i)) {
      const openLen = str.startsWith('<?php', i) ? 5 : 3;
      const end = str.indexOf('?>', i + openLen);
      if (end === -1) return out;
      i = end + 2;
      continue;
    }
    if (str.startsWith('<!--', i)) {
      const end = str.indexOf('-->', i + 4);
      if (end === -1) return out;
      i = end + 3;
      continue;
    }
    if (str[i] === '"' || str[i] === "'") {
      const q = str[i];
      i++;
      while (i < len) {
        if (str[i] === '\\') {
          i += 2;
          continue;
        }
        if (str[i] === q) {
          i++;
          break;
        }
        i++;
      }
      out += '""';
      continue;
    }
    out += str[i++];
  }
  return out;
}

/**
 * Analyze Ace directives on a single trimmed line to determine indent delta.
 */
function analyzeLineAceDirectives(trimmed) {
  let dedentBefore = 0;
  let indentAfter = 0;
  let switchBranch = false;
  let closesSwitch = false;
  let opensSwitch = false;
  let opensRawBlock = null; // 'php' | 'verbatim'
  let closesRawBlock = null;

  const { tokens } = scanDocument(trimmed);
  const directives = tokens.filter((t) => t.kind === 'directive');

  // Track simple same-line open/close pairs so `@if($x) hi @endif` has net delta 0
  const localStack = [];

  for (const d of directives) {
    const { name, hasParen, args } = d;

    if (name === 'php' && !hasParen) {
      localStack.push('php');
      opensRawBlock = 'php';
      continue;
    }
    if (name === 'endphp') {
      if (localStack.length > 0 && localStack[localStack.length - 1] === 'php') {
        localStack.pop();
        opensRawBlock = null;
      } else {
        closesRawBlock = 'php';
        dedentBefore++;
      }
      continue;
    }
    if (name === 'verbatim') {
      localStack.push('verbatim');
      opensRawBlock = 'verbatim';
      continue;
    }
    if (name === 'endverbatim') {
      if (localStack.length > 0 && localStack[localStack.length - 1] === 'verbatim') {
        localStack.pop();
        opensRawBlock = null;
      } else {
        closesRawBlock = 'verbatim';
        dedentBefore++;
      }
      continue;
    }

    if (name === 'section') {
      if (hasParen && args && splitArguments(args).length === 1) {
        localStack.push('section');
      }
      continue;
    }

    if (name === 'empty' && !hasParen) {
      if (localStack.length > 0 && localStack[localStack.length - 1] === 'forelse') {
        continue;
      }
      dedentBefore++;
      indentAfter++;
      continue;
    }

    if (name === 'else' || name === 'elseif') {
      if (localStack.length > 0 && (localStack[localStack.length - 1] === 'if' || localStack[localStack.length - 1] === 'unless')) {
        continue;
      }
      dedentBefore++;
      indentAfter++;
      continue;
    }

    if (name === 'case' || name === 'default') {
      switchBranch = true;
      continue;
    }

    if (name === 'switch') {
      opensSwitch = true;
      localStack.push('switch');
      continue;
    }

    if (name === 'endswitch') {
      if (localStack.length > 0 && localStack[localStack.length - 1] === 'switch') {
        localStack.pop();
        opensSwitch = false;
      } else {
        closesSwitch = true;
      }
      continue;
    }

    if (Object.prototype.hasOwnProperty.call(OPEN_DIRECTIVES, name)) {
      localStack.push(getBlockType(name));
      continue;
    }

    if (Object.prototype.hasOwnProperty.call(CLOSE_DIRECTIVES, name)) {
      const expected = CLOSE_DIRECTIVES[name];
      const idx = localStack.lastIndexOf(expected);
      if (idx !== -1) {
        localStack.splice(idx, 1);
      } else {
        dedentBefore++;
      }
    }
  }

  indentAfter += localStack.length;

  return {
    dedentBefore,
    indentAfter,
    switchBranch,
    opensSwitch,
    closesSwitch,
    opensRawBlock,
    closesRawBlock,
  };
}

/**
 * Analyze HTML open/close tags on a single line (after stripping echoes/quotes).
 */
function analyzeLineHtmlTags(trimmed) {
  const clean = stripAceEchoesAndQuotes(trimmed);
  let leadingCloses = 0;
  let unclosedOpens = 0;
  let trailingCloses = 0;
  let atLeading = true;
  let openRawTag = null;
  let openShiftTag = null;

  const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9:-]*)(?:\s[^>]*)?(\/?)>/g;
  const openStack = [];
  let lastIndex = 0;
  let match;

  while ((match = tagRe.exec(clean)) !== null) {
    const between = clean.slice(lastIndex, match.index).trim();
    if (between.length > 0) atLeading = false;
    lastIndex = match.index + match[0].length;

    const full = match[0];
    const tag = match[1].toLowerCase();
    const isClose = full.startsWith('</');
    const isSelfClose = match[2] === '/' || VOID_TAGS.has(tag);

    if (isClose) {
      const idx = openStack.lastIndexOf(tag);
      if (idx !== -1) {
        openStack.splice(idx, 1);
      } else if (atLeading) {
        leadingCloses++;
      } else {
        trailingCloses++;
      }
      continue;
    }

    atLeading = false;
    if (!isSelfClose) {
      openStack.push(tag);
    }
  }

  for (const tag of openStack) {
    unclosedOpens++;
    if (RAW_PRESERVE_TAGS.has(tag)) openRawTag = tag;
    if (RAW_SHIFT_TAGS.has(tag)) openShiftTag = tag;
  }

  // Handle unclosed multi-line opening tag like `<div\n class="foo"\n>`
  const openIncomplete = /<([a-zA-Z][a-zA-Z0-9:-]*)(?:\s[^>]*)$/.exec(clean);
  if (openIncomplete && !clean.startsWith('<!')) {
    const tag = openIncomplete[1].toLowerCase();
    if (!VOID_TAGS.has(tag)) {
      // Don't double-indent incomplete attribute tags beyond 1 level
      unclosedOpens++;
    }
  }

  return {
    leadingCloses,
    unclosedOpens,
    trailingCloses,
    openRawTag,
    openShiftTag,
  };
}

/**
 * Format an Ace Blade / HTML view template cleanly and idempotently.
 */
function formatDocument(text, options = {}) {
  const indentSize = Math.max(2, Math.min(8, Number(options.indentSize) || 4));
  const collapseBlankLines = options.collapseBlankLines !== false;
  const baseIndent = Math.max(0, Number(options.baseIndent) || 0);
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const unit = ' '.repeat(indentSize);

  const lines = text.split(/\r?\n/);
  const result = [];

  let indent = baseIndent;
  let blankRun = 0;

  // Context states for preserved multi-line blocks
  let rawMode = null; // null | { kind: 'preserve'|'shift'|'php'|'verbatim'|'comment', endTag: string, endRe?: RegExp, baseDelta?: number, blockBaseIndent?: number, startedMin?: number }
  const switchCaseActive = []; // stack of booleans for each open @switch: whether a @case/@default is active
  let inHtmlComment = false;
  let inPhpTag = false;
  let phpBlockBaseDelta = 0;
  let phpBlockStartIndent = 0;

  const pushFormatted = (lineStr, level) => {
    result.push(unit.repeat(Math.max(0, level)) + lineStr);
  };

  for (let idx = 0; idx < lines.length; idx++) {
    const original = lines[idx];
    const trimmed = original.trim();

    // ------------------------------------------------------------------
    // 1. Inside <pre> or <textarea> — keep contents completely untouched
    // ------------------------------------------------------------------
    if (rawMode && rawMode.kind === 'preserve') {
      const closeRe = new RegExp(`</${rawMode.endTag}\\s*>`, 'i');
      if (closeRe.test(original)) {
        indent = Math.max(baseIndent, rawMode.blockIndent);
        rawMode = null;
        result.push(original.replace(/\s+$/, ''));
      } else {
        result.push(original);
      }
      blankRun = 0;
      continue;
    }

    // ------------------------------------------------------------------
    // 2. Inside @verbatim ... @endverbatim — preserve body verbatim
    // ------------------------------------------------------------------
    if (rawMode && rawMode.kind === 'verbatim') {
      if (/^\s*@endverbatim\b/.test(original)) {
        indent = Math.max(baseIndent, indent - 1);
        pushFormatted(trimmed, indent);
        rawMode = null;
      } else {
        result.push(original.replace(/\s+$/, ''));
      }
      blankRun = 0;
      continue;
    }

    // ------------------------------------------------------------------
    // 3. Inside @php ... @endphp — align opener/closer, indent body nicely
    // ------------------------------------------------------------------
    if (rawMode && rawMode.kind === 'php') {
      if (/^\s*@endphp\b/.test(original)) {
        indent = Math.max(baseIndent, indent - 1);
        pushFormatted(trimmed, indent);
        rawMode = null;
        blankRun = 0;
        continue;
      }
      if (trimmed === '') {
        if (!collapseBlankLines || blankRun < 1) {
          result.push('');
          blankRun++;
        }
        continue;
      }
      blankRun = 0;
      const curSpaces = leadingSpaces(original);
      if (rawMode.startedMin === null) {
        rawMode.startedMin = curSpaces;
      }
      const relativeSpaces = Math.max(0, curSpaces - rawMode.startedMin);
      const targetPrefix = unit.repeat(indent) + ' '.repeat(relativeSpaces);
      result.push(targetPrefix + trimmed);
      continue;
    }

    // ------------------------------------------------------------------
    // 4. Inside <script> or <style> — shift inner lines relative to block
    // ------------------------------------------------------------------
    if (rawMode && rawMode.kind === 'shift') {
      const closeRe = new RegExp(`^\\s*</${rawMode.endTag}\\s*>`, 'i');
      if (closeRe.test(original)) {
        indent = Math.max(baseIndent, rawMode.blockIndent);
        pushFormatted(trimmed, indent);
        rawMode = null;
        blankRun = 0;
        continue;
      }
      if (trimmed === '') {
        if (!collapseBlankLines || blankRun < 1) {
          result.push('');
          blankRun++;
        }
        continue;
      }
      blankRun = 0;
      const curSpaces = leadingSpaces(original);
      if (rawMode.startedMin === null) {
        rawMode.startedMin = curSpaces;
      }
      const relativeSpaces = Math.max(0, curSpaces - rawMode.startedMin);
      const innerBase = rawMode.blockIndent + (rawMode.keepFlush ? 0 : 1);
      result.push(unit.repeat(innerBase) + ' '.repeat(relativeSpaces) + trimmed);
      continue;
    }

    // ------------------------------------------------------------------
    // 5. Inside multi-line {{-- ... --}} comment
    // ------------------------------------------------------------------
    if (rawMode && rawMode.kind === 'comment') {
      pushFormatted(trimmed, trimmed === '--}}' ? indent : indent + 1);
      if (trimmed.includes('--}}')) {
        rawMode = null;
      }
      blankRun = 0;
      continue;
    }

    // ------------------------------------------------------------------
    // 6. Inside multi-line <!-- ... --> HTML comment
    // ------------------------------------------------------------------
    if (inHtmlComment) {
      pushFormatted(trimmed, trimmed === '-->' ? indent : indent);
      if (trimmed.includes('-->')) {
        inHtmlComment = false;
      }
      blankRun = 0;
      continue;
    }

    // ------------------------------------------------------------------
    // 7. Inside multi-line <?php ... ?> block
    // ------------------------------------------------------------------
    if (inPhpTag) {
      if (trimmed.includes('?>')) {
        inPhpTag = false;
        if (trimmed === '?>') {
          pushFormatted(trimmed, phpBlockStartIndent);
        } else {
          const curSpaces = leadingSpaces(original);
          const rel = Math.max(0, curSpaces - phpBlockBaseDelta);
          result.push(unit.repeat(phpBlockStartIndent) + ' '.repeat(rel) + trimmed);
        }
        blankRun = 0;
        continue;
      }
      if (trimmed === '') {
        if (!collapseBlankLines || blankRun < 1) {
          result.push('');
          blankRun++;
        }
        continue;
      }
      blankRun = 0;
      const curSpaces = leadingSpaces(original);
      const rel = Math.max(0, curSpaces - phpBlockBaseDelta);
      result.push(unit.repeat(phpBlockStartIndent) + ' '.repeat(rel) + trimmed);
      continue;
    }

    // ------------------------------------------------------------------
    // 8. Blank lines
    // ------------------------------------------------------------------
    if (trimmed === '') {
      if (idx === lines.length - 1) continue;
      if (!collapseBlankLines || blankRun < 1) {
        result.push('');
        blankRun++;
      }
      continue;
    }
    blankRun = 0;

    // ------------------------------------------------------------------
    // 9. Multi-line openers: {{-- comment, <!-- comment, <?php block
    // ------------------------------------------------------------------
    if (trimmed.startsWith('{{--') && !trimmed.includes('--}}')) {
      pushFormatted(trimmed, indent);
      rawMode = { kind: 'comment' };
      continue;
    }

    if (trimmed.startsWith('<!--') && !trimmed.includes('-->')) {
      pushFormatted(trimmed, indent);
      inHtmlComment = true;
      continue;
    }

    if (trimmed.startsWith('<?php') && !trimmed.includes('?>')) {
      phpBlockStartIndent = indent;
      phpBlockBaseDelta = leadingSpaces(original);
      pushFormatted(trimmed, indent);
      inPhpTag = true;
      continue;
    }

    // Doctype stays flush with current indent
    if (/^<!DOCTYPE\b/i.test(trimmed)) {
      pushFormatted(trimmed, indent);
      continue;
    }

    // ------------------------------------------------------------------
    // 10. Normal line: compute Ace + HTML indent adjustments
    // ------------------------------------------------------------------
    const ace = analyzeLineAceDirectives(trimmed);
    const html = analyzeLineHtmlTags(trimmed);

    // Handle @switch / @case / @default / @endswitch cleanly
    let printIndent = indent;
    let extraSwitchDedent = 0;
    if (ace.switchBranch && switchCaseActive.length > 0) {
      if (switchCaseActive[switchCaseActive.length - 1]) {
        extraSwitchDedent = 1;
      }
      switchCaseActive[switchCaseActive.length - 1] = true;
    }
    if (ace.closesSwitch && switchCaseActive.length > 0) {
      const hadCase = switchCaseActive.pop();
      extraSwitchDedent = hadCase ? 2 : 1;
    }

    printIndent = Math.max(baseIndent, indent - ace.dedentBefore - extraSwitchDedent - html.leadingCloses);
    pushFormatted(trimmed, printIndent);

    let nextIndent = printIndent + ace.indentAfter + html.unclosedOpens - html.trailingCloses;
    if (ace.switchBranch) {
      nextIndent += 1;
    }
    if (ace.opensSwitch) {
      switchCaseActive.push(false);
    }
    indent = Math.max(baseIndent, nextIndent);

    // Enter raw block modes if opened and not closed on the same line
    if (ace.opensRawBlock === 'verbatim') {
      rawMode = { kind: 'verbatim' };
    } else if (ace.opensRawBlock === 'php') {
      rawMode = { kind: 'php', startedMin: null };
    } else if (html.openRawTag) {
      rawMode = { kind: 'preserve', endTag: html.openRawTag, blockIndent: printIndent };
      indent = printIndent;
    } else if (html.openShiftTag) {
      // Peek ahead to detect whether the block content starts flush with opener (e.g. home.php <script>)
      let keepFlush = false;
      for (let p = idx + 1; p < lines.length; p++) {
        const peek = lines[p];
        if (peek.trim() === '') continue;
        if (new RegExp(`^\\s*</${html.openShiftTag}\\s*>`, 'i').test(peek)) break;
        const openerSpaces = leadingSpaces(original);
        const innerSpaces = leadingSpaces(peek);
        if (innerSpaces === openerSpaces) keepFlush = true;
        break;
      }
      rawMode = { kind: 'shift', endTag: html.openShiftTag, blockIndent: printIndent, startedMin: null, keepFlush };
      indent = printIndent;
    }
  }

  // Trim trailing blank lines and end with a single EOL
  while (result.length > 0 && result[result.length - 1] === '') {
    result.pop();
  }
  return result.join(eol) + eol;
}

module.exports = {
  DIRECTIVE_CATEGORIES,
  DIRECTIVE_DOCS,
  LOOP_PROPERTY_DOCS,
  ECHO_DOCS,
  DIRECTIVE_SIGNATURES,
  VIEW_REF_DIRECTIVES,
  OPEN_DIRECTIVES,
  CLOSE_DIRECTIVES,
  isAceTemplate,
  scanDocument,
  analyzeDocument,
  formatDocument,
  parseComponentProps,
  findViewRefAtOffset,
  findActiveSignatureAtOffset,
};
