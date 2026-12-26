<?php

if (!defined('ACE_START_TIME')) {
    define('ACE_START_TIME', hrtime(true));
}
define('ACE_PUBLIC_DIR', __DIR__);
define('ROOT_DIR', dirname(__DIR__));

require_once ROOT_DIR . '/vendor/autoload.php';

use Ace\Application;

$rootDir = ROOT_DIR;

/**
 * Load .env file
 */
$envFile = $rootDir . '/.env';

// Auto-create .env from .env.example on fresh install if missing
if (!file_exists($envFile) && file_exists($rootDir . '/.env.example')) {
    @copy($rootDir . '/.env.example', $envFile);
}

\Ace\Config::loadEnv($envFile);

// Load configurations (supports cached config in production)
$config = \Ace\Config::load($rootDir);

// Instantiate Application (pass configLoaded: true so Config::load() runs only once)
$app = new Application($rootDir, $config, true);

// Auto-run migrations only when explicitly enabled via APP_AUTO_MIGRATE=true.
// Run `php ace migrate` during deploy/development instead of on every HTTP request.
$autoMigrate = (bool) ($config['auto_migrate'] ?? false);

if ($autoMigrate && $app->db) {
    try {
        $app->db->runMigrations();
    } catch (\Throwable $e) {
        // Silently continue so initial static page displays without crashing
    }
}

// Load application routes
$router = $app->router;
require_once $rootDir . '/routes/web.php';

// Load API routes (auto-prefixed with /api, CORS + API key middleware applied)
// Routes can opt out of authentication with ->public().
$apiRoutesFile = $rootDir . '/routes/api.php';
if (file_exists($apiRoutesFile)) {
    $router->group('/api', function ($router) use ($apiRoutesFile) {
        require_once $apiRoutesFile;
    }, [
        \Ace\Middlewares\CorsMiddleware::class,
        \Ace\Middlewares\ApiKeyMiddleware::class,
    ]);
}

// Run the Application
$app->run();