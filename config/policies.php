<?php

/**
 * Authorization Policies Configuration
 *
 * Policies are auto-discovered by convention:
 *   App\Models\Post => App\Policies\PostPolicy
 *
 * Use the map below only when a model/policy does not follow the convention.
 */

return [
    // Namespace used for policy auto-discovery.
    'namespace' => $_ENV['POLICY_NAMESPACE'] ?? 'App\\Policies',

    // Explicit model class => policy class overrides.
    'map' => [
        // \App\Models\User::class => \App\Policies\UserPolicy::class,
    ],
];
