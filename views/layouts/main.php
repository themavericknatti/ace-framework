<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="dark" />
    <meta name="theme-color" content="#060a14" />
    <meta name="description" content="@yield('description', 'Ace PHP MVC Framework - a fast, secure, zero-npm PHP framework for modern teams.')" />
    <title>@yield('title', 'Ace PHP MVC Framework')</title>
    @css
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
    @stack('styles')
    @yield('style')
</head>
<body style="margin: 0; padding: 0; font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; background-color: #0f172a; color: #f8fafc;">
    @yield('content')
    @toasts
    @stack('scripts')
    @yield('script')
</body>
</html>
