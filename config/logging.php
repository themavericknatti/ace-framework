<?php

return [
    'enabled' => filter_var($_ENV['LOG_ENABLED'] ?? true, FILTER_VALIDATE_BOOLEAN),
    'format' => strtolower((string) ($_ENV['LOG_FORMAT'] ?? 'text')), // text | json
    'level' => strtolower((string) ($_ENV['LOG_LEVEL'] ?? 'debug')),
    'file' => $_ENV['LOG_FILE'] ?? 'storage/logs/app.log',
];
