<?php

return [
    'meta_title' => 'Ace PHP MVC Framework — PHP moderne, sans superflu',
    'meta_description' => 'Ace est un framework MVC léger, inspiré de Laravel, pour PHP 8.2+. Créez des applications web et API sécurisées avec le routage, un ORM ActiveRecord, des schémas pilotés par les modèles, des politiques, des vues façon Blade, des files d’attente, des paiements et une CLI puissante — sans aucun npm requis.',
    'brand_subtitle' => 'Framework PHP MVC',
    'nav_aria' => 'Navigation principale',
    'lang_aria' => 'Sélecteur de langue',
    'toggle_nav' => 'Afficher ou masquer la navigation',
    'footer_aria' => 'Pied de page',

    'nav' => [
        'features' => 'Fonctionnalités',
        'architecture' => 'Architecture',
        'quickstart' => 'Démarrage rapide',
        'cli' => 'CLI',
        'github' => 'GitHub ↗',
        'get_started' => 'Commencer',
    ],

    'copy' => 'Copier',
    'copied' => 'Copié !',

    'hero' => [
        'title_before' => 'Des applications PHP modernes,',
        'title_highlight' => 'structurées dès le premier jour.',
        'lead' => 'Ace est un framework MVC léger, inspiré de Laravel, pour PHP 8.2+. Créez des applications web et API sécurisées avec le routage, un ORM ActiveRecord, des schémas pilotés par les modèles, des politiques, des vues façon Blade, des files d’attente, des paiements et une CLI puissante — sans aucun npm requis.',
        'cta_primary' => 'Commencer à développer',
        'cta_secondary' => 'Lire le guide',
        'terminal_aria' => 'Commande d’installation rapide',
        'stats_aria' => 'Caractéristiques du framework',
        'stats' => [
            'runtime' => 'environnement',
            'framework' => 'framework',
            'zero_npm_label' => 'Zéro npm',
            'zero_npm_text' => 'requis',
            'license_label' => 'MIT',
            'license_text' => 'sous licence',
        ],
    ],

    'features' => [
        'kicker' => 'Conçu pour les développeurs',
        'heading' => 'Tout ce qu’il faut pour livrer, sans le superflu.',
        'subtitle' => 'Des outils guidés par les conventions et une architecture en couches claire vous laissent vous concentrer sur vos fonctionnalités pendant qu’Ace gère la plomberie.',
        'items' => [
            'routing' => [
                'title' => 'Routage expressif',
                'text' => 'Des routes GET, POST, PUT et DELETE claires, des groupes, des middlewares, des URL nommées et des ressources API dans :routes.',
            ],
            'orm' => [
                'title' => 'ORM ActiveRecord',
                'text' => 'Modèles avec relations, casts, suppressions logiques, transactions par points de sauvegarde et un QueryBuilder complet pour vos vraies requêtes.',
            ],
            'schema' => [
                'title' => 'Schéma piloté par le modèle',
                'text' => 'Déclarez vos tables une seule fois avec :define_schema, compilez vers MySQL, SQLite ou PostgreSQL et synchronisez en toute sécurité avec :schema_check.',
            ],
            'security' => [
                'title' => 'Politiques & Gate',
                'text' => 'Politiques découvertes automatiquement, :gate_authorize, directives de vue et middlewares de route centralisent les autorisations.',
            ],
            'views' => [
                'title' => 'Gabarits façon Blade',
                'text' => 'Mises en page, sections, composants avec :props, stacks :push/:stack, métadonnées :loop, :class, :json et vérificateur :view_lint.',
            ],
            'shield' => [
                'title' => 'Sécurité intégrée',
                'text' => 'Pare-feu applicatif, protection CSRF, assainissement XSS, limitation de débit, en-têtes de sécurité et authentification par clé API.',
            ],
            'queues' => [
                'title' => 'Files d’attente & paiements',
                'text' => 'Files de tâches en arrière-plan et paiements multi-passerelles — Paystack, Flutterwave, Stripe, crypto — avec webhooks idempotents.',
            ],
            'cli' => [
                'title' => 'CLI développeur',
                'text' => 'Générez contrôleurs, modèles, politiques et migrations, exécutez des seeders, gérez les files et vérifiez la santé de l’app avec :php_ace.',
            ],
        ],
    ],

    'architecture' => [
        'kicker' => 'Architecture propre',
        'heading' => 'Un cycle de vie de requête prévisible.',
        'subtitle' => 'Les contrôleurs restent légers, la logique métier vit dans les services et chaque requête SQL appartient à un dépôt.',
        'flow_aria' => 'Cycle de vie de la requête',
        'steps' => [
            'request' => 'Requête',
            'router' => 'Routeur',
            'middleware' => 'Middleware',
            'controller' => 'Contrôleur',
            'form_request' => 'FormRequest',
            'service' => 'Service',
            'repository' => 'Dépôt',
            'model' => 'Modèle',
            'response' => 'Réponse',
        ],
        'layers' => [
            'controllers' => [
                'title' => 'Les contrôleurs orchestrent',
                'text' => 'Validez avec les FormRequests, autorisez avec les Policies ou Gate et déléguez le travail aux services.',
            ],
            'services' => [
                'title' => 'Les services portent la logique',
                'text' => 'Les workflows réutilisables et les calculs vivent dans :services — sans SQL ni rendu.',
            ],
            'repositories' => [
                'title' => 'Les dépôts gèrent les données',
                'text' => 'Toutes les requêtes et la persistance vivent dans :repositories, et retournent des modèles ou des collections.',
            ],
        ],
    ],

    'quickstart' => [
        'kicker' => 'Démarrage rapide',
        'heading' => 'De zéro à prêt en quelques minutes.',
        'subtitle' => 'Initialisez un projet, connectez votre base, migrez et lancez le serveur — quatre étapes et vous développez.',
        'steps' => [
            'create' => [
                'title' => 'Créer le projet',
                'text' => 'Générez une nouvelle application Ace avec Composer.',
            ],
            'env' => [
                'title' => 'Configurer l’environnement',
                'text' => 'Copiez :env_example vers :env et renseignez vos identifiants de base de données.',
            ],
            'migrate' => [
                'title' => 'Migrer & synchroniser le schéma',
                'text' => 'Exécutez les migrations en attente, ou créez les tables et index manquants depuis les schémas de modèles.',
            ],
            'serve' => [
                'title' => 'Commencer à développer',
                'text' => 'Lancez le serveur de développement et ouvrez :localhost.',
            ],
        ],
    ],

    'cli' => [
        'kicker' => 'Ligne de commande',
        'heading' => 'Une CLI qui fait le gros du travail.',
        'subtitle' => 'Générez du code, gérez la base, contrôlez la santé de l’app et traitez les tâches depuis un seul outil : :php_ace.',
        'commands' => [
            'serve' => 'Démarrer le serveur de développement local',
            'make_controller' => 'Générer une classe contrôleur',
            'make_model' => 'Générer un modèle avec définition de schéma',
            'make_policy' => 'Générer une classe de politique',
            'make_migration' => 'Générer une migration de base de données',
            'migrate' => 'Exécuter les migrations en attente',
            'schema_check' => 'Comparer la base réelle aux schémas des modèles',
            'schema_sync' => 'Créer les tables, colonnes et index manquants',
            'route_list' => 'Lister les routes enregistrées, y compris le support HEAD implicite',
            'view_lint' => 'Vérifier les directives déséquilibrées dans les gabarits',
            'queue_work' => 'Traiter les tâches en arrière-plan',
            'health' => 'Vérifier l’environnement, le stockage et la base de données',
            'tinker' => 'Ouvrir la console interactive REPL',
            'down' => 'Passer l’application en mode maintenance',
        ],
    ],

    'cta' => [
        'kicker' => 'Prêt quand vous l’êtes',
        'heading' => 'Construisez votre prochaine application PHP avec Ace.',
        'subtitle' => 'Architecture propre, tout inclus et zéro npm. Démarrez en moins d’une minute.',
        'primary' => 'Commencer',
        'secondary' => 'Voir sur GitHub',
    ],

    'footer' => [
        'license' => 'Licence MIT',
        'guide' => 'Guide',
        'deployment' => 'Déploiement',
        'api_health' => 'État API',
    ],
];
