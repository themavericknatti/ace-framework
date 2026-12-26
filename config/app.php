<?php

$appEnv = strtolower((string) ($_ENV['APP_ENV'] ?? 'production'));
$isNonProduction = in_array($appEnv, ['local', 'development', 'testing'], true);

return [
    'name' => $_ENV['APP_NAME'] ?? 'Ace Application',
    'env' => $appEnv,
    // Debug defaults to off in production; set APP_DEBUG=true explicitly to override.
    'debug' => isset($_ENV['APP_DEBUG'])
        ? filter_var($_ENV['APP_DEBUG'], FILTER_VALIDATE_BOOLEAN)
        : $isNonProduction,
    'url' => $_ENV['APP_URL'] ?? 'http://localhost:8000',
    'timezone' => $_ENV['APP_TIMEZONE'] ?? 'UTC',
    'locale' => $_ENV['APP_LOCALE'] ?? 'en',
    'fallback_locale' => $_ENV['APP_FALLBACK_LOCALE'] ?? 'en',
    'auto_migrate' => filter_var($_ENV['APP_AUTO_MIGRATE'] ?? 'false', FILTER_VALIDATE_BOOLEAN),
    'session_lazy' => filter_var($_ENV['SESSION_LAZY'] ?? 'false', FILTER_VALIDATE_BOOLEAN),
    'request_id' => filter_var($_ENV['REQUEST_ID_ENABLED'] ?? true, FILTER_VALIDATE_BOOLEAN),
    'trusted_proxies' => array_values(array_filter(array_map('trim', explode(',', $_ENV['TRUSTED_PROXIES'] ?? '127.0.0.1,::1')))),
    
    // Frontend CSS Framework: 'tailwind', 'bootstrap', or 'none' (Zero npm required, instant CDN)
    'css_framework' => $_ENV['CSS_FRAMEWORK'] ?? 'tailwind',
    
    // Auth configuration
    'userClass' => \App\Models\User::class,
];

