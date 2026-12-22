@extends('layouts/main')

@section('title', 'Ace PHP MVC Framework — Modern PHP, Zero Bloat')

@section('style')
<style>
    :root {
        --ace-bg: #060a14;
        --ace-surface: rgba(15, 23, 42, 0.72);
        --ace-border: rgba(148, 163, 184, 0.16);
        --ace-border-strong: rgba(129, 140, 248, 0.45);
        --ace-heading: #f8fafc;
        --ace-text: #e2e8f0;
        --ace-muted: #94a3b8;
        --ace-dim: #64748b;
        --ace-indigo: #6366f1;
        --ace-indigo-light: #818cf8;
        --ace-cyan: #22d3ee;
        --ace-emerald: #34d399;
    }

    .ace-landing,
    .ace-landing * {
        box-sizing: border-box;
    }

    .ace-landing {
        position: relative;
        min-height: 100vh;
        overflow-x: hidden;
        color: var(--ace-text);
        background:
            radial-gradient(900px 520px at 12% -10%, rgba(99, 102, 241, 0.22), transparent 60%),
            radial-gradient(820px 480px at 88% 4%, rgba(34, 211, 238, 0.12), transparent 60%),
            var(--ace-bg);
        font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
    }

    .ace-landing a {
        color: inherit;
        text-decoration: none;
    }

    .ace-container {
        width: min(1120px, calc(100% - 2.5rem));
        margin: 0 auto;
    }

    /* Navigation */
    .ace-nav {
        position: sticky;
        top: 0;
        z-index: 60;
        background: rgba(6, 10, 20, 0.78);
        border-bottom: 1px solid var(--ace-border);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
    }

    .ace-nav-inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        min-height: 68px;
    }

    .ace-brand {
        display: inline-flex;
        align-items: center;
        gap: 0.65rem;
        color: var(--ace-heading);
        font-size: 1.05rem;
        font-weight: 800;
        letter-spacing: -0.01em;
    }

    .ace-brand-mark {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        border-radius: 10px;
        color: #fff;
        background: linear-gradient(135deg, var(--ace-indigo), #8b5cf6);
        box-shadow: 0 8px 22px rgba(99, 102, 241, 0.35);
    }

    .ace-brand small {
        color: var(--ace-muted);
        font-size: 0.74rem;
        font-weight: 600;
    }

    .ace-nav-links {
        display: flex;
        align-items: center;
        gap: 1.5rem;
    }

    .ace-nav-links a.ace-nav-link {
        color: var(--ace-muted);
        font-size: 0.9rem;
        font-weight: 600;
        transition: color 0.15s ease;
    }

    .ace-nav-links a.ace-nav-link:hover {
        color: var(--ace-heading);
    }

    .ace-nav-toggle {
        display: none;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 0.65rem;
        border: 1px solid var(--ace-border);
        background: rgba(148, 163, 184, 0.08);
        color: var(--ace-heading);
        cursor: pointer;
    }

    .ace-nav-toggle svg {
        width: 20px;
        height: 20px;
    }

    /* Buttons */
    .ace-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        padding: 0.8rem 1.25rem;
        border: 1px solid transparent;
        border-radius: 0.8rem;
        font-size: 0.9rem;
        font-weight: 700;
        white-space: nowrap;
        transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease, border-color 0.15s ease;
    }

    .ace-btn:hover {
        transform: translateY(-1px);
    }

    .ace-btn-primary {
        color: #fff;
        background: linear-gradient(135deg, var(--ace-indigo), #8b5cf6);
        box-shadow: 0 12px 26px rgba(99, 102, 241, 0.3);
    }

    .ace-btn-primary:hover {
        box-shadow: 0 16px 32px rgba(99, 102, 241, 0.42);
    }

    .ace-btn-ghost {
        color: var(--ace-heading);
        background: rgba(148, 163, 184, 0.06);
        border-color: var(--ace-border);
    }

    .ace-btn-ghost:hover {
        background: rgba(148, 163, 184, 0.12);
        border-color: rgba(148, 163, 184, 0.32);
    }

    .ace-btn-sm {
        padding: 0.55rem 0.9rem;
        border-radius: 0.65rem;
        font-size: 0.82rem;
    }

    /* Hero */
    .ace-hero {
        position: relative;
        padding: 5.5rem 0 4.5rem;
        text-align: center;
        overflow: hidden;
    }

    .ace-hero::before {
        content: '';
        position: absolute;
        inset: 0;
        pointer-events: none;
        background-image:
            linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px);
        background-size: 56px 56px;
        -webkit-mask-image: radial-gradient(ellipse at center, #000 18%, transparent 72%);
        mask-image: radial-gradient(ellipse at center, #000 18%, transparent 72%);
    }

    .ace-hero-inner {
        position: relative;
        z-index: 1;
    }

    .ace-pill {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.42rem 0.9rem;
        border: 1px solid rgba(129, 140, 248, 0.35);
        border-radius: 999px;
        background: rgba(99, 102, 241, 0.12);
        color: #c7d2fe;
        font-size: 0.82rem;
        font-weight: 600;
    }

    .ace-pill-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--ace-emerald);
        box-shadow: 0 0 0 4px rgba(52, 211, 153, 0.15);
    }

    .ace-pill-sep {
        color: var(--ace-dim);
    }

    .ace-hero h1 {
        max-width: 860px;
        margin: 1.4rem auto 1.1rem;
        color: var(--ace-heading);
        font-size: clamp(2.35rem, 6vw, 4.2rem);
        font-weight: 800;
        line-height: 1.05;
        letter-spacing: -0.04em;
    }

    .ace-gradient {
        background: linear-gradient(120deg, #a5b4fc 0%, #818cf8 35%, var(--ace-cyan) 100%);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
    }

    .ace-lede {
        max-width: 720px;
        margin: 0 auto 2rem;
        color: var(--ace-muted);
        font-size: clamp(1rem, 2vw, 1.16rem);
        line-height: 1.7;
    }

    .ace-hero-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0.85rem;
        margin-bottom: 2.2rem;
    }

    .ace-terminal {
        max-width: 680px;
        margin: 0 auto 2rem;
        overflow: hidden;
        text-align: left;
        background: #030712;
        border: 1px solid rgba(148, 163, 184, 0.2);
        border-radius: 1rem;
        box-shadow: 0 24px 60px rgba(2, 6, 23, 0.55);
    }

    .ace-terminal-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.65rem 0.9rem;
        background: rgba(15, 23, 42, 0.7);
        border-bottom: 1px solid rgba(148, 163, 184, 0.12);
    }

    .ace-terminal-dots {
        display: inline-flex;
        gap: 0.35rem;
    }

    .ace-terminal-dots i {
        display: inline-block;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #334155;
    }

    .ace-terminal-dots i:nth-child(1) { background: #f87171; }
    .ace-terminal-dots i:nth-child(2) { background: #fbbf24; }
    .ace-terminal-dots i:nth-child(3) { background: #34d399; }

    .ace-terminal-title {
        color: var(--ace-dim);
        font-family: 'JetBrains Mono', monospace;
        font-size: 0.72rem;
    }

    .ace-terminal-body {
        margin: 0;
        padding: 1rem 1.1rem;
        overflow-x: auto;
        color: #cbd5e1;
        font-family: 'JetBrains Mono', monospace;
        font-size: 0.86rem;
        line-height: 1.8;
    }

    .ace-prompt {
        color: var(--ace-emerald);
        user-select: none;
    }

    .ace-copy-btn {
        padding: 0.3rem 0.6rem;
        border: 1px solid var(--ace-border);
        border-radius: 0.45rem;
        background: rgba(148, 163, 184, 0.08);
        color: var(--ace-muted);
        font-family: inherit;
        font-size: 0.72rem;
        font-weight: 700;
        cursor: pointer;
        transition: color 0.15s ease, border-color 0.15s ease, background 0.15s ease;
    }

    .ace-copy-btn:hover {
        color: #fff;
        border-color: rgba(129, 140, 248, 0.5);
        background: rgba(99, 102, 241, 0.16);
    }

    .ace-copy-btn.is-copied {
        color: var(--ace-emerald);
        border-color: rgba(52, 211, 153, 0.4);
    }

    .ace-hero-stats {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0.65rem;
    }

    .ace-stat-chip {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        padding: 0.45rem 0.8rem;
        border: 1px solid var(--ace-border);
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.55);
        color: var(--ace-muted);
        font-size: 0.78rem;
    }

    .ace-stat-chip strong {
        color: var(--ace-heading);
        font-weight: 700;
    }

    /* Sections */
    .ace-section {
        position: relative;
        padding: 4.5rem 0;
        scroll-margin-top: 80px;
    }

    .ace-section-head {
        max-width: 720px;
        margin: 0 auto 2.6rem;
        text-align: center;
    }

    .ace-kicker {
        display: inline-block;
        margin-bottom: 0.75rem;
        color: var(--ace-indigo-light);
        font-size: 0.75rem;
        font-weight: 800;
        letter-spacing: 0.12em;
        text-transform: uppercase;
    }

    .ace-section-head h2,
    .ace-cta-box h2 {
        margin: 0 0 0.8rem;
        color: var(--ace-heading);
        font-size: clamp(1.7rem, 3.4vw, 2.35rem);
        line-height: 1.15;
        letter-spacing: -0.03em;
    }

    .ace-section-head p {
        margin: 0;
        color: var(--ace-muted);
        font-size: 1rem;
        line-height: 1.7;
    }

    .ace-landing code {
        padding: 0.12rem 0.38rem;
        border: 1px solid rgba(99, 102, 241, 0.2);
        border-radius: 0.35rem;
        background: rgba(99, 102, 241, 0.12);
        color: #c7d2fe;
        font-family: 'JetBrains Mono', monospace;
        font-size: 0.82em;
    }

    /* Features */
    .ace-feature-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 1rem;
    }

    .ace-feature {
        padding: 1.4rem;
        border: 1px solid var(--ace-border);
        border-radius: 1rem;
        background: var(--ace-surface);
        transition: transform 0.18s ease, border-color 0.18s ease, background 0.18s ease;
    }

    .ace-feature:hover {
        transform: translateY(-3px);
        border-color: var(--ace-border-strong);
        background: rgba(17, 25, 45, 0.85);
    }

    .ace-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 42px;
        height: 42px;
        margin-bottom: 1rem;
        border: 1px solid rgba(129, 140, 248, 0.22);
        border-radius: 0.75rem;
        background: rgba(99, 102, 241, 0.14);
        color: var(--ace-indigo-light);
    }

    .ace-icon svg {
        width: 21px;
        height: 21px;
    }

    .ace-feature:nth-child(3n + 2) .ace-icon {
        border-color: rgba(34, 211, 238, 0.22);
        background: rgba(34, 211, 238, 0.1);
        color: var(--ace-cyan);
    }

    .ace-feature:nth-child(3n + 3) .ace-icon {
        border-color: rgba(52, 211, 153, 0.22);
        background: rgba(52, 211, 153, 0.1);
        color: var(--ace-emerald);
    }

    .ace-feature h3 {
        margin: 0 0 0.5rem;
        color: var(--ace-heading);
        font-size: 1.02rem;
        font-weight: 700;
    }

    .ace-feature p {
        margin: 0;
        color: var(--ace-muted);
        font-size: 0.88rem;
        line-height: 1.65;
    }

    /* Architecture */
    .ace-arch-panel {
        padding: 1.6rem;
        border: 1px solid var(--ace-border);
        border-radius: 1.25rem;
        background: linear-gradient(180deg, rgba(15, 23, 42, 0.78), rgba(15, 23, 42, 0.42));
    }

    .ace-flow {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 0.3rem;
        margin-bottom: 2rem;
    }

    .ace-flow-step {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        padding: 0.4rem 0.55rem;
        border: 1px solid var(--ace-border);
        border-radius: 0.65rem;
        background: rgba(2, 6, 23, 0.55);
        color: var(--ace-heading);
        font-size: 0.74rem;
        font-weight: 600;
        white-space: nowrap;
    }

    .ace-flow-step.is-accent {
        border-color: rgba(129, 140, 248, 0.45);
        background: rgba(99, 102, 241, 0.12);
        color: #c7d2fe;
    }

    .ace-flow-num {
        color: var(--ace-indigo-light);
        font-family: 'JetBrains Mono', monospace;
        font-size: 0.64rem;
    }

    .ace-flow-arrow {
        color: var(--ace-dim);
        font-size: 0.72rem;
    }

    .ace-layer-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 1rem;
    }

    .ace-layer {
        padding: 1.15rem 1.25rem;
        border: 1px solid var(--ace-border);
        border-radius: 0.9rem;
        background: rgba(2, 6, 23, 0.35);
    }

    .ace-layer h4 {
        margin: 0 0 0.35rem;
        color: var(--ace-heading);
        font-size: 0.93rem;
    }

    .ace-layer p {
        margin: 0;
        color: var(--ace-muted);
        font-size: 0.82rem;
        line-height: 1.6;
    }

    /* Quick start */
    .ace-steps {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1rem;
    }

    .ace-step {
        display: flex;
        flex-direction: column;
        gap: 0.8rem;
        padding: 1.35rem;
        border: 1px solid var(--ace-border);
        border-radius: 1rem;
        background: var(--ace-surface);
    }

    .ace-step-head {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .ace-step-num {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: 30px;
        height: 30px;
        border: 1px solid rgba(129, 140, 248, 0.35);
        border-radius: 0.55rem;
        background: rgba(99, 102, 241, 0.16);
        color: #c7d2fe;
        font-size: 0.78rem;
        font-weight: 800;
    }

    .ace-step h3 {
        margin: 0;
        color: var(--ace-heading);
        font-size: 1rem;
    }

    .ace-step p {
        margin: 0;
        color: var(--ace-muted);
        font-size: 0.86rem;
        line-height: 1.65;
    }

    .ace-code-panel {
        margin-top: auto;
        overflow: hidden;
        border: 1px solid rgba(148, 163, 184, 0.16);
        border-radius: 0.75rem;
        background: #030712;
    }

    .ace-code-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.45rem 0.65rem;
        background: rgba(15, 23, 42, 0.6);
        border-bottom: 1px solid rgba(148, 163, 184, 0.12);
    }

    .ace-code-label {
        color: var(--ace-dim);
        font-family: 'JetBrains Mono', monospace;
        font-size: 0.68rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
    }

    .ace-code-block {
        margin: 0;
        padding: 0.8rem 0.9rem;
        overflow-x: auto;
        color: #cbd5e1;
        font-family: 'JetBrains Mono', monospace;
        font-size: 0.78rem;
        line-height: 1.7;
        white-space: pre;
    }

    /* CLI */
    .ace-cli-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
        gap: 0.75rem;
    }

    .ace-cli-item {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        padding: 0.95rem 1rem;
        border: 1px solid var(--ace-border);
        border-radius: 0.85rem;
        background: var(--ace-surface);
    }

    .ace-cli-cmd {
        color: #7dd3fc;
        font-family: 'JetBrains Mono', monospace;
        font-size: 0.8rem;
        word-break: break-word;
    }

    .ace-cli-desc {
        color: var(--ace-muted);
        font-size: 0.8rem;
    }

    /* CTA */
    .ace-cta {
        padding: 1rem 0 4.5rem;
    }

    .ace-cta-box {
        padding: 2.6rem 1.5rem;
        text-align: center;
        border: 1px solid rgba(129, 140, 248, 0.3);
        border-radius: 1.5rem;
        background:
            radial-gradient(circle at 20% 20%, rgba(99, 102, 241, 0.28), transparent 45%),
            radial-gradient(circle at 80% 80%, rgba(34, 211, 238, 0.18), transparent 50%),
            rgba(15, 23, 42, 0.8);
    }

    .ace-cta-box p {
        max-width: 560px;
        margin: 0 auto 1.8rem;
        color: var(--ace-muted);
        line-height: 1.7;
    }

    .ace-cta-box .ace-hero-actions {
        margin-bottom: 0;
    }

    /* Footer */
    .ace-footer {
        padding: 1.6rem 0;
        border-top: 1px solid var(--ace-border);
        color: var(--ace-dim);
        font-size: 0.82rem;
    }

    .ace-footer-inner {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem 1.2rem;
    }

    .ace-footer strong {
        color: var(--ace-muted);
    }

    .ace-footer-links {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
    }

    .ace-footer-links a:hover {
        color: var(--ace-heading);
    }

    @media (max-width: 860px) {
        .ace-nav-toggle {
            display: inline-flex;
        }

        .ace-nav-links {
            display: none;
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            flex-direction: column;
            align-items: stretch;
            gap: 0.2rem;
            padding: 1rem 1.25rem 1.25rem;
            background: #060a14;
            border-bottom: 1px solid var(--ace-border);
            box-shadow: 0 20px 40px rgba(2, 6, 23, 0.5);
        }

        .ace-nav-links.is-open {
            display: flex;
        }

        .ace-nav-links a.ace-nav-link {
            padding: 0.7rem 0.4rem;
            font-size: 0.95rem;
        }

        .ace-nav-links .ace-btn {
            margin-top: 0.5rem;
            text-align: center;
        }
    }

    @media (max-width: 1100px) {
        .ace-flow {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 0.5rem;
        }

        .ace-flow-step {
            justify-content: center;
        }

        .ace-flow-arrow {
            display: none;
        }
    }

    @media (max-width: 720px) {
        .ace-hero {
            padding: 3.5rem 0 3rem;
        }

        .ace-section {
            padding: 3.2rem 0;
        }

        .ace-nav-inner {
            min-height: 62px;
        }

        .ace-steps {
            grid-template-columns: 1fr;
        }
    }

    @media (max-width: 640px) {
        .ace-container {
            width: calc(100% - 1.75rem);
        }

        .ace-flow {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .ace-arch-panel {
            padding: 1.1rem;
        }

        .ace-terminal-body,
        .ace-code-block {
            white-space: pre-wrap;
            word-break: break-word;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .ace-landing *,
        .ace-landing *::before,
        .ace-landing *::after {
            transition: none !important;
            scroll-behavior: auto !important;
        }
    }
</style>
@endsection

@section('content')
<div class="ace-landing" id="top">
    <header class="ace-nav">
        <div class="ace-container ace-nav-inner">
            <a class="ace-brand" href="@url(route('home'))">
                <span class="ace-brand-mark" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M13.5 2 4 13.5h6L9.5 22 20 10h-6.2L13.5 2Z"/></svg>
                </span>
                Ace <small>PHP MVC Framework</small>
            </a>

            <nav class="ace-nav-links" id="ace-nav-menu" aria-label="Primary">
                <a class="ace-nav-link" href="#features">Features</a>
                <a class="ace-nav-link" href="#architecture">Architecture</a>
                <a class="ace-nav-link" href="#quickstart">Quick Start</a>
                <a class="ace-nav-link" href="#cli">CLI</a>
                <a class="ace-nav-link" href="https://github.com/themavericknatti/ace-framework" target="_blank" rel="noopener">GitHub ↗</a>
                <a class="ace-btn ace-btn-primary ace-btn-sm" href="#quickstart">Get Started</a>
            </nav>

            <button class="ace-nav-toggle" id="ace-nav-toggle" type="button" aria-controls="ace-nav-menu" aria-expanded="false" aria-label="Toggle navigation">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
            </button>
        </div>
    </header>

    <main>
        <section class="ace-hero" id="hero">
            <div class="ace-container ace-hero-inner">
                <span class="ace-pill">
                    <span class="ace-pill-dot" aria-hidden="true"></span>
                    Ace PHP MVC Framework
                    <span class="ace-pill-sep">·</span>
                    v{{ $version }}
                </span>

                <h1>Modern PHP applications,<br><span class="ace-gradient">structured from day one.</span></h1>

                <p class="ace-lede">
                    Ace is a lightweight, Laravel-inspired MVC framework for PHP 8.2+. Build secure web apps and APIs with routing, an ActiveRecord ORM, model-driven schema, policies, Blade-like views, queues, payments and a powerful CLI — zero npm required.
                </p>

                <div class="ace-hero-actions">
                    <a class="ace-btn ace-btn-primary" href="#quickstart">Start building</a>
                    <a class="ace-btn ace-btn-ghost" href="https://github.com/themavericknatti/ace-framework/blob/main/GUIDE.md" target="_blank" rel="noopener">Read the Guide</a>
                </div>

                <div class="ace-terminal" aria-label="Quick install command">
                    <div class="ace-terminal-head">
                        <span class="ace-terminal-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                        <span class="ace-terminal-title">bash</span>
                        <button class="ace-copy-btn" type="button" data-copy-target="#hero-install">Copy</button>
                    </div>
<pre class="ace-terminal-body" id="hero-install"><span class="ace-prompt">$</span> composer create-project acex/ace-framework my-app
<span class="ace-prompt">$</span> cd my-app &amp;&amp; php ace serve</pre>
                </div>

                <div class="ace-hero-stats" aria-label="Framework facts">
                    <span class="ace-stat-chip"><strong>PHP {{ $phpVersion }}</strong> runtime</span>
                    <span class="ace-stat-chip"><strong>v{{ $version }}</strong> framework</span>
                    <span class="ace-stat-chip"><strong>Zero npm</strong> required</span>
                    <span class="ace-stat-chip"><strong>MIT</strong> licensed</span>
                </div>
            </div>
        </section>

        <section class="ace-section" id="features">
            <div class="ace-container">
                <div class="ace-section-head">
                    <span class="ace-kicker">Built for developers</span>
                    <h2>Everything you need to ship, without the bloat.</h2>
                    <p>Convention-driven tooling and a clean layered architecture let you focus on features while Ace handles the plumbing.</p>
                </div>

                <div class="ace-feature-grid">
                    <article class="ace-feature">
                        <div class="ace-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="2"/><path d="M6 17V9a4 4 0 0 1 4-4h8"/><path d="m15 2 3 3-3 3"/></svg>
                        </div>
                        <h3>Expressive routing</h3>
                        <p>Clean GET, POST, PUT and DELETE routes, route groups, middleware, named URLs and API resources in <code>routes/</code>.</p>
                    </article>

                    <article class="ace-feature">
                        <div class="ace-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></svg>
                        </div>
                        <h3>ActiveRecord ORM</h3>
                        <p>Models with relationships, casts, soft deletes, savepoint transactions and an enterprise QueryBuilder for real queries.</p>
                    </article>

                    <article class="ace-feature">
                        <div class="ace-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
                        </div>
                        <h3>Model-driven schema</h3>
                        <p>Declare tables once with <code>defineSchema()</code>, compile to MySQL, SQLite or PostgreSQL and sync safely with <code>schema:check</code>.</p>
                    </article>

                    <article class="ace-feature">
                        <div class="ace-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 6v6c0 5 3.4 7.7 8 9 4.6-1.3 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/></svg>
                        </div>
                        <h3>Policies &amp; Gate</h3>
                        <p>Auto-discovered policies, <code>Gate::authorize()</code>, view directives and route middleware keep authorization in one place.</p>
                    </article>

                    <article class="ace-feature">
                        <div class="ace-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 20V9"/></svg>
                        </div>
                        <h3>Blade-like templates</h3>
                        <p>Layouts, sections, components with <code>@@props</code>, <code>@@push</code>/<code>@@stack</code> stacks, <code>$loop</code> metadata, <code>@@class</code>, <code>@@json</code> and a <code>php ace view:lint</code> checker.</p>
                    </article>

                    <article class="ace-feature">
                        <div class="ace-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
                        </div>
                        <h3>Built-in security</h3>
                        <p>Web application firewall, CSRF protection, XSS sanitization, rate limiting, security headers and API key authentication.</p>
                    </article>

                    <article class="ace-feature">
                        <div class="ace-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/></svg>
                        </div>
                        <h3>Queues &amp; payments</h3>
                        <p>Background job queues and multi-gateway payments — Paystack, Flutterwave, Stripe, crypto — with idempotent webhooks.</p>
                    </article>

                    <article class="ace-feature">
                        <div class="ace-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m6 9 3 3-3 3"/><path d="M12 15h5"/></svg>
                        </div>
                        <h3>Developer CLI</h3>
                        <p>Scaffold controllers, models, policies and migrations, run seeds, manage queues and inspect health with <code>php ace</code>.</p>
                    </article>
                </div>
            </div>
        </section>

        <section class="ace-section" id="architecture">
            <div class="ace-container">
                <div class="ace-section-head">
                    <span class="ace-kicker">Clean architecture</span>
                    <h2>A predictable request lifecycle.</h2>
                    <p>Controllers stay thin, business logic lives in services, and every database query belongs to a repository.</p>
                </div>

                <div class="ace-arch-panel">
                    <div class="ace-flow" role="list" aria-label="Request lifecycle">
                        <div class="ace-flow-step is-accent" role="listitem"><span class="ace-flow-num">01</span>Request</div>
                        <span class="ace-flow-arrow" aria-hidden="true">→</span>
                        <div class="ace-flow-step" role="listitem"><span class="ace-flow-num">02</span>Router</div>
                        <span class="ace-flow-arrow" aria-hidden="true">→</span>
                        <div class="ace-flow-step" role="listitem"><span class="ace-flow-num">03</span>Middleware</div>
                        <span class="ace-flow-arrow" aria-hidden="true">→</span>
                        <div class="ace-flow-step" role="listitem"><span class="ace-flow-num">04</span>Controller</div>
                        <span class="ace-flow-arrow" aria-hidden="true">→</span>
                        <div class="ace-flow-step" role="listitem"><span class="ace-flow-num">05</span>FormRequest</div>
                        <span class="ace-flow-arrow" aria-hidden="true">→</span>
                        <div class="ace-flow-step" role="listitem"><span class="ace-flow-num">06</span>Service</div>
                        <span class="ace-flow-arrow" aria-hidden="true">→</span>
                        <div class="ace-flow-step" role="listitem"><span class="ace-flow-num">07</span>Repository</div>
                        <span class="ace-flow-arrow" aria-hidden="true">→</span>
                        <div class="ace-flow-step" role="listitem"><span class="ace-flow-num">08</span>Model</div>
                        <span class="ace-flow-arrow" aria-hidden="true">→</span>
                        <div class="ace-flow-step is-accent" role="listitem"><span class="ace-flow-num">09</span>Response</div>
                    </div>

                    <div class="ace-layer-grid">
                        <div class="ace-layer">
                            <h4>Controllers orchestrate</h4>
                            <p>Validate with FormRequests, authorize with Policies or Gate, and delegate work to services.</p>
                        </div>
                        <div class="ace-layer">
                            <h4>Services own logic</h4>
                            <p>Reusable workflows and calculations live in <code>app/Services</code> — no SQL, no rendering.</p>
                        </div>
                        <div class="ace-layer">
                            <h4>Repositories own data</h4>
                            <p>All queries and persistence live in <code>app/Repositories</code>, returning models and collections.</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section class="ace-section" id="quickstart">
            <div class="ace-container">
                <div class="ace-section-head">
                    <span class="ace-kicker">Quick start</span>
                    <h2>From zero to running in minutes.</h2>
                    <p>Scaffold a project, connect your database, migrate and serve — four steps and you are building.</p>
                </div>

                <div class="ace-steps">
                    <article class="ace-step">
                        <div class="ace-step-head">
                            <span class="ace-step-num">1</span>
                            <h3>Create the project</h3>
                        </div>
                        <p>Scaffold a fresh Ace application with Composer.</p>
                        <div class="ace-code-panel">
                            <div class="ace-code-top">
                                <span class="ace-code-label">bash</span>
                                <button class="ace-copy-btn" type="button" data-copy-target="#qs-1">Copy</button>
                            </div>
<pre class="ace-code-block" id="qs-1">composer create-project acex/ace-framework my-app
cd my-app</pre>
                        </div>
                    </article>

                    <article class="ace-step">
                        <div class="ace-step-head">
                            <span class="ace-step-num">2</span>
                            <h3>Configure environment</h3>
                        </div>
                        <p>Copy <code>.env.example</code> to <code>.env</code> and set your database credentials.</p>
                        <div class="ace-code-panel">
                            <div class="ace-code-top">
                                <span class="ace-code-label">bash</span>
                                <button class="ace-copy-btn" type="button" data-copy-target="#qs-2">Copy</button>
                            </div>
<pre class="ace-code-block" id="qs-2">cp .env.example .env</pre>
                        </div>
                    </article>

                    <article class="ace-step">
                        <div class="ace-step-head">
                            <span class="ace-step-num">3</span>
                            <h3>Migrate &amp; sync schema</h3>
                        </div>
                        <p>Run pending migrations, or create missing tables and indexes from model schemas.</p>
                        <div class="ace-code-panel">
                            <div class="ace-code-top">
                                <span class="ace-code-label">bash</span>
                                <button class="ace-copy-btn" type="button" data-copy-target="#qs-3">Copy</button>
                            </div>
<pre class="ace-code-block" id="qs-3">php ace migrate
php ace schema:sync</pre>
                        </div>
                    </article>

                    <article class="ace-step">
                        <div class="ace-step-head">
                            <span class="ace-step-num">4</span>
                            <h3>Start building</h3>
                        </div>
                        <p>Launch the development server and open <code>http://localhost:8000</code>.</p>
                        <div class="ace-code-panel">
                            <div class="ace-code-top">
                                <span class="ace-code-label">bash</span>
                                <button class="ace-copy-btn" type="button" data-copy-target="#qs-4">Copy</button>
                            </div>
<pre class="ace-code-block" id="qs-4">php ace serve</pre>
                        </div>
                    </article>
                </div>
            </div>
        </section>

        <section class="ace-section" id="cli">
            <div class="ace-container">
                <div class="ace-section-head">
                    <span class="ace-kicker">Command line</span>
                    <h2>A CLI that does the busywork.</h2>
                    <p>Generate code, manage the database, inspect health and work with jobs from one runner: <code>php ace</code>.</p>
                </div>

                <div class="ace-cli-grid">
                    <div class="ace-cli-item">
                        <code class="ace-cli-cmd">php ace serve</code>
                        <span class="ace-cli-desc">Start the local development server</span>
                    </div>
                    <div class="ace-cli-item">
                        <code class="ace-cli-cmd">php ace make:controller Post</code>
                        <span class="ace-cli-desc">Generate a controller class</span>
                    </div>
                    <div class="ace-cli-item">
                        <code class="ace-cli-cmd">php ace make:model Post</code>
                        <span class="ace-cli-desc">Generate a model with a schema definition</span>
                    </div>
                    <div class="ace-cli-item">
                        <code class="ace-cli-cmd">php ace make:policy Post</code>
                        <span class="ace-cli-desc">Generate a policy class</span>
                    </div>
                    <div class="ace-cli-item">
                        <code class="ace-cli-cmd">php ace make:migration create_posts</code>
                        <span class="ace-cli-desc">Generate a database migration</span>
                    </div>
                    <div class="ace-cli-item">
                        <code class="ace-cli-cmd">php ace migrate</code>
                        <span class="ace-cli-desc">Run pending database migrations</span>
                    </div>
                    <div class="ace-cli-item">
                        <code class="ace-cli-cmd">php ace schema:check</code>
                        <span class="ace-cli-desc">Compare the live database to model schemas</span>
                    </div>
                    <div class="ace-cli-item">
                        <code class="ace-cli-cmd">php ace schema:sync</code>
                        <span class="ace-cli-desc">Create missing tables, columns and indexes</span>
                    </div>
                    <div class="ace-cli-item">
                        <code class="ace-cli-cmd">php ace route:list</code>
                        <span class="ace-cli-desc">List registered routes, including implicit HEAD support</span>
                    </div>
                    <div class="ace-cli-item">
                        <code class="ace-cli-cmd">php ace view:lint</code>
                        <span class="ace-cli-desc">Lint view templates for unbalanced directives</span>
                    </div>
                    <div class="ace-cli-item">
                        <code class="ace-cli-cmd">php ace queue:work</code>
                        <span class="ace-cli-desc">Process background jobs</span>
                    </div>
                    <div class="ace-cli-item">
                        <code class="ace-cli-cmd">php ace health</code>
                        <span class="ace-cli-desc">Check environment, storage and database</span>
                    </div>
                    <div class="ace-cli-item">
                        <code class="ace-cli-cmd">php ace tinker</code>
                        <span class="ace-cli-desc">Open the interactive REPL console</span>
                    </div>
                    <div class="ace-cli-item">
                        <code class="ace-cli-cmd">php ace down</code>
                        <span class="ace-cli-desc">Put the application into maintenance mode</span>
                    </div>
                </div>
            </div>
        </section>

        <section class="ace-cta">
            <div class="ace-container">
                <div class="ace-cta-box">
                    <span class="ace-kicker">Ready when you are</span>
                    <h2>Build your next PHP application with Ace.</h2>
                    <p>Clean architecture, batteries included and zero npm. Get started in less than a minute.</p>
                    <div class="ace-hero-actions">
                        <a class="ace-btn ace-btn-primary" href="#quickstart">Get started</a>
                        <a class="ace-btn ace-btn-ghost" href="https://github.com/themavericknatti/ace-framework" target="_blank" rel="noopener">View on GitHub</a>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <footer class="ace-footer">
        <div class="ace-container ace-footer-inner">
            <span>Ace PHP MVC Framework <strong>v{{ $version }}</strong> · MIT License</span>
            <nav class="ace-footer-links" aria-label="Footer">
                <a href="https://github.com/themavericknatti/ace-framework/blob/main/GUIDE.md" target="_blank" rel="noopener">Guide</a>
                <a href="https://github.com/themavericknatti/ace-framework/blob/main/how-to-upload.md" target="_blank" rel="noopener">Deployment</a>
                <a href="https://github.com/themavericknatti/ace" target="_blank" rel="noopener">acex/core</a>
                <a href="/api/health" target="_blank" rel="noopener">API health</a>
            </nav>
        </div>
    </footer>
</div>
@endsection

@section('script')
<script>
(function () {
    var toggle = document.getElementById('ace-nav-toggle');
    var menu = document.getElementById('ace-nav-menu');
    if (toggle && menu) {
        toggle.addEventListener('click', function () {
            var isOpen = menu.classList.toggle('is-open');
            toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
        var links = menu.querySelectorAll('a');
        for (var i = 0; i < links.length; i++) {
            links[i].addEventListener('click', function () {
                menu.classList.remove('is-open');
                toggle.setAttribute('aria-expanded', 'false');
            });
        }
    }

    function fallbackCopy(text, onCopied) {
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '-9999px';
        document.body.appendChild(area);
        area.select();
        var ok = false;
        try {
            ok = document.execCommand('copy');
        } catch (err) {
            ok = false;
        }
        document.body.removeChild(area);
        if (ok) {
            onCopied();
        }
    }

    var buttons = document.querySelectorAll('[data-copy-target]');
    for (var j = 0; j < buttons.length; j++) {
        buttons[j].addEventListener('click', function () {
            var target = document.querySelector(this.getAttribute('data-copy-target'));
            if (!target) {
                return;
            }
            var text = target.textContent.replace(/^\s*\$\s?/gm, '').trim();
            var button = this;
            var original = button.textContent;
            var onCopied = function () {
                button.textContent = 'Copied!';
                button.classList.add('is-copied');
                window.setTimeout(function () {
                    button.textContent = original;
                    button.classList.remove('is-copied');
                }, 1600);
            };
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(text).then(onCopied).catch(function () {
                    fallbackCopy(text, onCopied);
                });
            } else {
                fallbackCopy(text, onCopied);
            }
        });
    }
})();
</script>
@endsection