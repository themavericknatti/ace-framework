<?php

/**
 * API Routes
 *
 * All routes defined here are automatically:
 *   - Prefixed with /api
 *   - Protected by CORS middleware
 *   - Protected by API key authentication middleware (opt out per route with ->public())
 *   - Free from CSRF verification
 *   - Stateless (no session started)
 *
 * Example public route:
 *   $router->get('/health', fn() => ['status' => 'ok'])->public();
 *
 * Usage:
 *   $router->get('/users', [App\Controllers\Api\UserController::class, 'index']);
 *   // Resolves to: GET /api/users
 *
 * Versioning:
 *   $router->group('/v1', function($router) {
 *       $router->get('/users', [App\Controllers\Api\V1\UserController::class, 'index']);
 *   });
 *   // Resolves to: GET /api/v1/users
 */

/** @var \Ace\Router $router */

// Health check endpoint (public — explicitly opts out of API key authentication)
// Access: GET /api/health
$router->get('/health', function() {
    return [
        'success' => true,
        'status'  => 'ok',
        'message' => 'API is running',
        'time'    => date('Y-m-d H:i:s'),
        'version' => \Ace\Application::VERSION,
    ];
})->public();
