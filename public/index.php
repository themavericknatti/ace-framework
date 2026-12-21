<?php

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

// Instantiate Application
$app = new Application($rootDir, $config);

// Auto-run migrations only when enabled or in development/testing.
// Production deployments should run `php ace migrate` during deploy, not on every request.
$autoMigrate = $_ENV['APP_AUTO_MIGRATE'] ?? getenv('APP_AUTO_MIGRATE');
if ($autoMigrate === false || $autoMigrate === '') {
    $appEnv = strtolower((string) ($_ENV['APP_ENV'] ?? getenv('APP_ENV') ?: 'production'));
    $autoMigrate = in_array($appEnv, ['local', 'development', 'testing'], true);
} else {
    $autoMigrate = filter_var($autoMigrate, FILTER_VALIDATE_BOOLEAN);
}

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