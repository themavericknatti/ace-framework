<?php

namespace App\Controllers;

use Ace\Application;
use Ace\Controller;
use Ace\Lang;
use Ace\Request;

class HomeController extends Controller
{
    /**
     * Display the application welcome page.
     */
    public function index(Request $request): string
    {
        $locale = $this->resolveLocale(); // ?lang= -> session -> config('locale')

        return $this->render('home', [
            'appName' => 'Ace PHP MVC Framework',
            'version' => config('version', '1.3.0'),
            'phpVersion' => PHP_VERSION,
            'locale' => $locale,
            'supportedLocales' => $this->supportedLocales(),
        ]);
    }
}
