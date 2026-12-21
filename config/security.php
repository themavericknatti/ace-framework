<?php

return [
    'firewall' => [
        'enabled' => filter_var($_ENV['FIREWALL_ENABLED'] ?? true, FILTER_VALIDATE_BOOLEAN),
        'mode' => $_ENV['FIREWALL_MODE'] ?? 'block', // block | monitor
    ],
    'security_headers' => [
        'enabled' => filter_var($_ENV['SECURITY_HEADERS_ENABLED'] ?? true, FILTER_VALIDATE_BOOLEAN),
    ],
    'rate_limit' => [
        'enabled' => filter_var($_ENV['RATE_LIMIT_ENABLED'] ?? true, FILTER_VALIDATE_BOOLEAN),
        'limit' => (int) ($_ENV['RATE_LIMIT_LIMIT'] ?? 60),
        'window' => (int) ($_ENV['RATE_LIMIT_WINDOW'] ?? 60),
    ],
    'cors' => [
        'enabled' => filter_var($_ENV['CORS_ENABLED'] ?? true, FILTER_VALIDATE_BOOLEAN),
    ],
    'api_key' => [
        // Require API keys for /api routes by default (use ->public() to opt out).
        'required' => filter_var($_ENV['API_KEY_REQUIRED'] ?? true, FILTER_VALIDATE_BOOLEAN),
        // Disabled by default: query-string keys leak into logs and referrers.
        'allow_query_key' => filter_var($_ENV['API_ALLOW_QUERY_KEY'] ?? false, FILTER_VALIDATE_BOOLEAN),
        // Only refresh api_keys.last_used_at if older than this many seconds.
        'last_used_throttle' => (int) ($_ENV['API_KEY_LAST_USED_THROTTLE'] ?? 60),
    ],
    'csrf' => [
        'enabled' => filter_var($_ENV['CSRF_ENABLED'] ?? true, FILTER_VALIDATE_BOOLEAN),
    ],
    'maintenance' => [
        'check_enabled' => filter_var($_ENV['MAINTENANCE_CHECK_ENABLED'] ?? true, FILTER_VALIDATE_BOOLEAN),
    ],
    'csp' => [
        'enabled' => filter_var($_ENV['CSP_ENABLED'] ?? true, FILTER_VALIDATE_BOOLEAN),
        'policy' => $_ENV['CSP_POLICY'] ?? null,
    ],
    'input_sanitization' => [
        // Output escaping ({{ }} / e()) is the real XSS defense; disable input
        // mutation when you need to preserve rich text or API payloads verbatim.
        'enabled' => filter_var($_ENV['INPUT_SANITIZATION_ENABLED'] ?? true, FILTER_VALIDATE_BOOLEAN),
    ],
];
