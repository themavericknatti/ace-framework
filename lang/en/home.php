<?php

return [
    'meta_title' => 'Ace PHP MVC Framework — Modern PHP, Zero Bloat',
    'meta_description' => 'Ace is a lightweight, Laravel-inspired MVC framework for PHP 8.2+. Build secure web apps and APIs with routing, an ActiveRecord ORM, model-driven schema, policies, Blade-like views, queues, payments and a powerful CLI — zero npm required.',
    'brand_subtitle' => 'PHP MVC Framework',
    'nav_aria' => 'Primary',
    'lang_aria' => 'Language switcher',
    'toggle_nav' => 'Toggle navigation',
    'footer_aria' => 'Footer',

    'nav' => [
        'features' => 'Features',
        'architecture' => 'Architecture',
        'quickstart' => 'Quick Start',
        'cli' => 'CLI',
        'github' => 'GitHub ↗',
        'get_started' => 'Get Started',
    ],

    'copy' => 'Copy',
    'copied' => 'Copied!',

    'hero' => [
        'title_before' => 'Modern PHP applications,',
        'title_highlight' => 'structured from day one.',
        'lead' => 'Ace is a lightweight, Laravel-inspired MVC framework for PHP 8.2+. Build secure web apps and APIs with routing, an ActiveRecord ORM, model-driven schema, policies, Blade-like views, queues, payments and a powerful CLI — zero npm required.',
        'cta_primary' => 'Start building',
        'cta_secondary' => 'Read the Guide',
        'terminal_aria' => 'Quick install command',
        'stats_aria' => 'Framework facts',
        'stats' => [
            'runtime' => 'runtime',
            'framework' => 'framework',
            'zero_npm_label' => 'Zero npm',
            'zero_npm_text' => 'required',
            'license_label' => 'MIT',
            'license_text' => 'licensed',
        ],
    ],

    'features' => [
        'kicker' => 'Built for developers',
        'heading' => 'Everything you need to ship, without the bloat.',
        'subtitle' => 'Convention-driven tooling and a clean layered architecture let you focus on features while Ace handles the plumbing.',
        'items' => [
            'routing' => [
                'title' => 'Expressive routing',
                'text' => 'Clean GET, POST, PUT and DELETE routes, route groups, middleware, named URLs and API resources in :routes.',
            ],
            'orm' => [
                'title' => 'ActiveRecord ORM',
                'text' => 'Models with relationships, casts, soft deletes, savepoint transactions and an enterprise QueryBuilder for real queries.',
            ],
            'schema' => [
                'title' => 'Model-driven schema',
                'text' => 'Declare tables once with :define_schema, compile to MySQL, SQLite or PostgreSQL and sync safely with :schema_check.',
            ],
            'security' => [
                'title' => 'Policies & Gate',
                'text' => 'Auto-discovered policies, :gate_authorize, view directives and route middleware keep authorization in one place.',
            ],
            'views' => [
                'title' => 'Blade-like templates',
                'text' => 'Layouts, sections, components with :props, :push/:stack stacks, :loop metadata, :class, :json and a :view_lint checker.',
            ],
            'shield' => [
                'title' => 'Built-in security',
                'text' => 'Web application firewall, CSRF protection, XSS sanitization, rate limiting, security headers and API key authentication.',
            ],
            'queues' => [
                'title' => 'Queues & payments',
                'text' => 'Background job queues and multi-gateway payments — Paystack, Flutterwave, Stripe, crypto — with idempotent webhooks.',
            ],
            'cli' => [
                'title' => 'Developer CLI',
                'text' => 'Scaffold controllers, models, policies and migrations, run seeds, manage queues and inspect health with :php_ace.',
            ],
        ],
    ],

    'architecture' => [
        'kicker' => 'Clean architecture',
        'heading' => 'A predictable request lifecycle.',
        'subtitle' => 'Controllers stay thin, business logic lives in services, and every database query belongs to a repository.',
        'flow_aria' => 'Request lifecycle',
        'steps' => [
            'request' => 'Request',
            'router' => 'Router',
            'middleware' => 'Middleware',
            'controller' => 'Controller',
            'form_request' => 'FormRequest',
            'service' => 'Service',
            'repository' => 'Repository',
            'model' => 'Model',
            'response' => 'Response',
        ],
        'layers' => [
            'controllers' => [
                'title' => 'Controllers orchestrate',
                'text' => 'Validate with FormRequests, authorize with Policies or Gate, and delegate work to services.',
            ],
            'services' => [
                'title' => 'Services own logic',
                'text' => 'Reusable workflows and calculations live in :services — no SQL, no rendering.',
            ],
            'repositories' => [
                'title' => 'Repositories own data',
                'text' => 'All queries and persistence live in :repositories, returning models and collections.',
            ],
        ],
    ],

    'quickstart' => [
        'kicker' => 'Quick start',
        'heading' => 'From zero to running in minutes.',
        'subtitle' => 'Scaffold a project, connect your database, migrate and serve — four steps and you are building.',
        'steps' => [
            'create' => [
                'title' => 'Create the project',
                'text' => 'Scaffold a fresh Ace application with Composer.',
            ],
            'env' => [
                'title' => 'Configure environment',
                'text' => 'Copy :env_example to :env and set your database credentials.',
            ],
            'migrate' => [
                'title' => 'Migrate & sync schema',
                'text' => 'Run pending migrations, or create missing tables and indexes from model schemas.',
            ],
            'serve' => [
                'title' => 'Start building',
                'text' => 'Launch the development server and open :localhost.',
            ],
        ],
    ],

    'cli' => [
        'kicker' => 'Command line',
        'heading' => 'A CLI that does the busywork.',
        'subtitle' => 'Generate code, manage the database, inspect health and work with jobs from one runner: :php_ace.',
        'commands' => [
            'serve' => 'Start the local development server',
            'make_controller' => 'Generate a controller class',
            'make_model' => 'Generate a model with a schema definition',
            'make_policy' => 'Generate a policy class',
            'make_migration' => 'Generate a database migration',
            'migrate' => 'Run pending database migrations',
            'schema_check' => 'Compare the live database to model schemas',
            'schema_sync' => 'Create missing tables, columns and indexes',
            'route_list' => 'List registered routes, including implicit HEAD support',
            'view_lint' => 'Lint view templates for unbalanced directives',
            'queue_work' => 'Process background jobs',
            'health' => 'Check environment, storage and database',
            'tinker' => 'Open the interactive REPL console',
            'down' => 'Put the application into maintenance mode',
        ],
    ],

    'cta' => [
        'kicker' => 'Ready when you are',
        'heading' => 'Build your next PHP application with Ace.',
        'subtitle' => 'Clean architecture, batteries included and zero npm. Get started in less than a minute.',
        'primary' => 'Get started',
        'secondary' => 'View on GitHub',
    ],

    'footer' => [
        'license' => 'MIT License',
        'guide' => 'Guide',
        'deployment' => 'Deployment',
        'api_health' => 'API health',
    ],
];
