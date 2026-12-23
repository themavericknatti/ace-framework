<?php

use App\Controllers\HomeController;

/** @var \Ace\Router $router */

// Default Welcome Route
$router->get('/', [HomeController::class, 'index'])->name('home');

// Language Switcher Route
$router->get('/lang/{locale}', [HomeController::class, 'switchLocale'])->name('lang.switch');
