<?php

return [
    'host' => $_ENV['DB_HOST'] ?? '127.0.0.1',
    'port' => $_ENV['DB_PORT'] ?? '3306',
    'database' => $_ENV['DB_NAME'] ?? 'ace_db',
    'username' => $_ENV['DB_USER'] ?? 'root',
    'password' => $_ENV['DB_PASS'] ?? '',
    'persistent' => isset($_ENV['DB_PERSISTENT'])
        ? filter_var($_ENV['DB_PERSISTENT'], FILTER_VALIDATE_BOOLEAN)
        : true,
    'lazy' => filter_var($_ENV['DB_LAZY'] ?? 'false', FILTER_VALIDATE_BOOLEAN),
];

