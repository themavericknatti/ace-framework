<?php

/**
 * API Routes
 *
 * All routes defined here are automatically:
 *   - Prefixed with /api
 *   - Protected by CORS middleware
 *   - Free from CSRF verification
 *   - Stateless (no session started)
 *
 * Wrap routes requiring authentication in the ApiKeyMiddleware group.
 *
 * Usage (protected):
 *   $router->group('', function ($router) {
 *       $router->get('/users', [App\Controllers\Api\UserController::class, 'index']);
 *   }, [\Ace\Middlewares\ApiKeyMiddleware::class]);
 *   // Resolves to: GET /api/users (requires Authorization: Bearer <key> or X-Api-Key)
 *
 * Versioning:
 *   $router->group('/v1', function($router) {
 *       $router->get('/users', [App\Controllers\Api\V1\UserController::class, 'index']);
 *   });
 *   // Resolves to: GET /api/v1/users
 */

/** @var \Ace\Router $router */

// Health check endpoint (public — no API key required)
// Access: GET /api/health
$router->get('/health', function() {
    return json_encode([
        'success' => true,
        'status'  => 'ok',
        'message' => 'API is running',
        'time'    => date('Y-m-d H:i:s'),
        'version' => config('version', \Ace\Application::VERSION),
    ]);
});

// Protected API routes — require a valid API key unless API_KEY_REQUIRED=false
$apiKeyRequired = filter_var(
    \Ace\Application::$app->config['security']['api_key']['required'] ?? true,
    FILTER_VALIDATE_BOOLEAN
);

$router->group('', function ($router) {
    // Add authenticated routes here, for example:
    // $router->get('/users', [App\Controllers\Api\UserController::class, 'index']);
}, $apiKeyRequired ? [\Ace\Middlewares\ApiKeyMiddleware::class] : []);
