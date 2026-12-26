<?php

return [
    // Cache driver: 'file' (default) or 'redis' (requires ext-redis)
    'driver' => $_ENV['CACHE_DRIVER'] ?? 'file',

    // File cache storage path and automatic self-cleaning limits
    'path' => $_ENV['CACHE_PATH'] ?? 'storage/cache',
    'max_files' => (int) ($_ENV['CACHE_MAX_FILES'] ?? 1000),
    'gc_interval' => (int) ($_ENV['CACHE_GC_INTERVAL'] ?? 300),
    'gc_probability' => (int) ($_ENV['CACHE_GC_PROBABILITY'] ?? 2),

    // Redis settings (used when CACHE_DRIVER=redis)
    'redis' => [
        'host' => $_ENV['REDIS_HOST'] ?? '127.0.0.1',
        'port' => (int) ($_ENV['REDIS_PORT'] ?? 6379),
        'password' => $_ENV['REDIS_PASSWORD'] ?? null,
        'database' => (int) ($_ENV['REDIS_DB'] ?? 0),
        'prefix' => $_ENV['CACHE_PREFIX'] ?? 'ace_cache:',
        'timeout' => (float) ($_ENV['REDIS_TIMEOUT'] ?? 1.5),
    ],
];
