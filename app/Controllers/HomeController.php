<?php

namespace App\Controllers;

use Ace\Controller;
use Ace\Request;

class HomeController extends Controller
{
    /**
     * Display the application welcome page.
     */
    public function index(Request $request): string
    {
        return $this->render('home', [
            'appName' => 'Ace PHP MVC Framework',
            'version' => config('version', '1.3.0'),
            'phpVersion' => PHP_VERSION,
        ]);
    }
}
