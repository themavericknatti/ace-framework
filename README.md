# ⚡ Ace PHP MVC Framework — Skeleton Application

[![PHP Version](https://img.shields.io/badge/PHP-8.2%2B-blue.svg)](https://php.net)
[![Framework Version](https://img.shields.io/badge/framework-v1.3.0-6366f1.svg)](https://github.com/themavericknatti/ace-framework)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Core Library](https://img.shields.io/badge/Powered%20By-acex%2Fcore-indigo.svg)](https://github.com/themavericknatti/ace)

The official application starter skeleton for the **Ace PHP MVC Framework**. Ace provides a modern, fast, and structured foundation for building web applications and REST APIs in PHP 8.2+ without bloated dependencies.

## ✨ Features

- 🔐 **Policies & Gate Authorization** — auto-discovered model policies (`app/Policies`), `Gate::allows/authorize`, `@can`/`@cannot` view directives, `CanMiddleware` route guards, and controller/FormRequest helpers.
- 🧱 **Model-Driven Cross-Platform Schema** — declare tables once with `defineSchema(Blueprint $table)`; compile to MySQL, SQLite, or PostgreSQL; derive casts and validation; detect drift and sync safely with `schema:check` / `schema:sync` / `schema:sql`.
- 🗄️ **ActiveRecord ORM & Enterprise QueryBuilder** — soft deletes, savepoint transactions, relationships with eager loading, `whereHas`/`withCount`, subqueries/joins, `cursor`/`chunkById`/`lazy`, and full-table mutation protection.
- 🛡️ **Security, Validation & API Keys** — built-in Firewall (WAF), CSRF protection, XSS sanitization, security headers, rate limiting, `FormRequest` validation, and API key authentication.
- 🎨 **Blade-like Views** — a fast compiler with `@extends`/`@section`/`@yield`, components + `@props` + slots, `@push`/`@stack`/`@once`, `$loop` metadata, `@class`/`@style`/`@json`, `@forelse`/`@switch`/`@php`, `@vite`, validation and authorization directives, `view:lint`, versioned caching, and a VS Code extension.
- 📦 **Queues, Payments, Idempotency & Cache** — background jobs, multi-gateway payments with idempotent webhooks, API idempotency middleware, file cache, structured logging, and health checks.

---

## 🚀 Quick Start

### 1. Create a New Project

You can scaffold a new project using Composer:

```bash
composer create-project acex/ace-framework my-app
cd my-app
```

> `acex/ace-framework` is an application skeleton, not a library. Install it with `composer create-project`, not `composer require`. The framework engine is installed automatically as the `acex/core` dependency.

Or clone this repository directly:

```bash
git clone https://github.com/themavericknatti/ace-framework.git my-app
cd my-app
composer install
```

### 2. Configure Environment

Copy the example environment configuration (automatically handled when using `composer create-project`):

```bash
cp .env.example .env
```

Open `.env` and set your database credentials:

```ini
APP_NAME="Ace Application"
APP_ENV=development
APP_DEBUG=true
APP_URL="http://localhost:8000"

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=ace_db
DB_USER=root
DB_PASS=
```

### 3. Run Database Migrations

Apply the initial schema:

```bash
php ace migrate
```

If your models declare `defineSchema(\Ace\Schema\Blueprint $table)`, you can also inspect, check, and sync the schema:

```bash
php ace schema:sql Post --driver=mysql   # Print generated CREATE TABLE SQL
php ace schema:check                     # Compare live DB against model schemas
php ace schema:sync                      # Create missing tables/columns/indexes
```

### 4. Start the Development Server

Launch the built-in development server:

```bash
php ace serve
```

Your application is now running at **[http://localhost:8000](http://localhost:8000)**!

---

## 📁 Directory Structure

```text
ace-framework/
├── app/
│   ├── Controllers/       # HTTP Controllers (e.g. HomeController.php)
│   ├── Jobs/              # Asynchronous / Queued background jobs
│   ├── Middlewares/       # HTTP & Route Middlewares
│   ├── Models/            # Active Record database models (e.g. User.php)
│   ├── Policies/          # Authorization policies (Gate / Policy)
│   ├── Repositories/      # Data access layer
│   ├── Requests/          # FormRequest validation classes
│   └── Services/          # Domain business logic layer
├── config/
│   ├── app.php            # Core application configuration
│   ├── cors.php           # CORS middleware settings (React, Vue, mobile apps)
│   ├── database.php       # PDO connection & database configuration
│   ├── payment.php        # Unified payment gateway configurations
│   ├── policies.php       # Policy namespace & model → policy overrides
│   ├── security.php       # Firewall, CSRF, rate limiting, API key settings
│   ├── settings.json      # Dynamic settings
│   └── templates.php      # Multi-template engine configuration
├── migrations/            # Version-controlled database migrations
├── public/                # Public web document root (pointed to by web servers)
│   ├── index.php          # Front Controller (Application entry point)
│   ├── .htaccess          # Apache rewrite rules
│   └── uploads/           # User file upload directory
├── routes/
│   ├── web.php            # Web routes (sessions, CSRF, template rendering)
│   └── api.php            # RESTful API routes (stateless, CORS, API Key / Bearer auth)
├── seeds/                 # Database seeders
├── storage/               # Application runtime storage
│   ├── cache/             # Rate-limiter & response cache
│   ├── framework/         # Maintenance down status & temp files
│   ├── logs/              # Application error & audit logs
│   └── views/             # Compiled template cache
├── tests/                 # Automated test suite
│   ├── Feature/           # Feature & integration tests
│   └── Unit/              # Unit tests
├── vendor/                # Composer dependencies (includes acex/core)
├── views/                 # Presentation layer (layouts, components, templates, error pages 403/404/500/503)
├── .env.example           # Example environment file
├── .gitignore             # Standard git ignore definitions
├── .htaccess              # Root security and rewrite rules for shared hosting
├── ace                    # Ace CLI Command Runner executable
├── composer.json          # Project Composer manifest
└── GUIDE.md               # Comprehensive architecture & developer guide
```

---

## 🎨 Views & Templates

Blade-like templates compile to plain PHP with a fast, quote-aware compiler:

```html
@extends('layouts/main')

@section('content')
    @forelse($products as $product)
        <article class="@class(['card', 'is-new' => $product->isNew()])">
            <h2>{{ $product->name }}</h2>
            <span>{{ $loop->iteration }} / {{ $loop->count }}</span>
        </article>
    @empty
        <p>No products yet.</p>
    @endforelse
@endsection

@push('scripts')
    <script>window.catalog = @json($catalog);</script>
@endpush
```

- `@props(['type' => 'info'])` declares component defaults; `$slot` and named `@slot('header')` work inside components.
- `@once` prevents duplicate script inclusion when partials are rendered repeatedly.
- `View::share('key', $value)` and `View::composer('layouts/*', ...)` inject shared data.
- `{{ $value }}` escapes strings, arrays, enums, and `Stringable` objects safely; wrap trusted HTML in `Ace\HtmlString` or `html('...')`.
- `old()` and `@error` read both session flash bags and Model validation errors (dot notation supported).
- `php ace view:lint [path] [--json]` checks templates for unbalanced/duplicate directives.
- **VS Code**: build and install the bundled extension for directive highlighting and snippets:

  ```bash
  python tools/vscode-ace-blade/build_vsix.py
  code --install-extension tools/vscode-ace-blade/ace-blade-0.2.1.vsix --force
  ```

See [GUIDE.md §11](GUIDE.md#11-views--templates).

---

## 🔐 Authorization (Policies & Gate)

Generate a policy and authorize actions with `Gate`. Policies are auto-discovered from `app/Policies` (`App\Models\Post` → `App\Policies\PostPolicy`), with overrides in `config/policies.php`.

```bash
php ace make:policy Post
```

```php
// Controller
$this->authorize('update', $post);        // throws AuthorizationException (403)
if ($this->can('create', Post::class)) {  // conditional check
    // ...
}

// View
@can('update', $post)
    <a href="/posts/{{ $post->id }}/edit">Edit</a>
@endcan
```

Use `Gate::allows()`, `Gate::authorize()`, and `Gate::define()` for global abilities, or `CanMiddleware` for route guards. See [GUIDE.md §27](GUIDE.md#27-authorization-policies--gate).

---

## 🧱 Model-Driven Schema

Declare table structure once on the model and reuse it for SQL generation, casts, validation, and drift detection:

```php
use Ace\Model;
use Ace\Schema\Blueprint;

class Post extends Model
{
    public static function tableName(): string { return 'posts'; }

    public static function defineSchema(Blueprint $table): void
    {
        $table->id();
        $table->string('title', 200);
        $table->enum('status', ['draft', 'published'])->default('draft');
        $table->timestamps();
    }
}
```

```bash
php ace schema:sql Post --driver=mysql
php ace schema:check            # Detect missing/extra columns, indexes, foreign keys
php ace schema:sync             # Safely create missing tables/columns/indexes
```

See [GUIDE.md §28](GUIDE.md#28-schema--model-driven-databases).

---

## 🛠️ Ace CLI Commands

The included `ace` executable provides helpful CLI commands for development:

| Command | Description |
| :--- | :--- |
| `php ace serve` | Start local PHP development server at localhost:8000 |
| `php ace migrate` | Execute pending database migrations |
| `php ace migrate:rollback` | Roll back the most recent migration batch |
| `php ace migrate:status` | Check status of all migrations |
| `php ace db:seed` | Run database seeders |
| `php ace make:controller <Name>` | Generate a new Controller class |
| `php ace make:model <Name>` | Generate a new Model with `defineSchema()` |
| `php ace make:policy <Name>` | Generate a Policy class for Gate authorization |
| `php ace make:migration <name>` | Generate a new migration file |
| `php ace make:seeder <Name>` | Generate a new seeder class |
| `php ace make:middleware <Name>` | Generate a custom HTTP middleware |
| `php ace make:job <Name>` | Generate a new queued background job |
| `php ace make:request <Name>` | Generate a FormRequest validation class |
| `php ace make:repository <Name>` | Generate a Repository class |
| `php ace make:service <Name>` | Generate a Service business logic class |
| `php ace schema:check [--model=X]` | Compare live database tables against model schemas |
| `php ace schema:sync [--model=X] [--drop-extra]` | Create missing schema tables/columns/indexes (safe, non-destructive) |
| `php ace schema:sql <Model> [--driver=mysql\|sqlite\|pgsql]` | Print CREATE SQL for a model schema |
| `php ace route:list [--method=X] [--path=X] [--json]` | List registered routes (GET includes implicit HEAD) |
| `php ace view:lint [path] [--json]` | Lint view templates for unbalanced directives |
| `php ace queue:work` | Run the background queue worker process |
| `php ace health` | Run environment, storage, and database health checks |
| `php ace config:cache` | Cache resolved configuration for production |
| `php ace config:clear` | Remove the cached configuration file |
| `php ace cache:clear` | Flush application cache entries |
| `php ace tinker` | Start interactive CLI console shell |
| `php ace down` / `php ace up` | Put application into or out of maintenance mode |

---

## 🧪 Testing

Run automated tests using PHPUnit:

```bash
composer test
# or
vendor/bin/phpunit
```

---

## 📖 Developer Documentation

For complete framework documentation, coding standards, layer responsibilities, and architecture guidelines, please consult:
- [GUIDE.md](GUIDE.md) — Comprehensive Ace Framework Architecture & Developer Guide
- [how-to-upload.md](how-to-upload.md) — Shared Hosting & cPanel Deployment Guide

---

## 📦 Core Engine & Ecosystem

- **Framework Core**: [`acex/core`](https://github.com/themavericknatti/ace)
- **Application Skeleton**: [`acex/ace-framework`](https://github.com/themavericknatti/ace-framework)

## 📄 License

The Ace PHP MVC Framework is open-sourced software licensed under the [MIT license](LICENSE).
