<?php
/**
 * 404 Not Found error page.
 *
 * @var string|null $message
 * @var bool|null $isDebug
 */

use Ace\Ui\Assets;
use Ace\Ui\Mascot;

$esc = static function (mixed $value): string {
    if (function_exists('e')) {
        return e((string) $value);
    }
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
};

$homeUrl = '/';
try {
    if (function_exists('route') && !empty(\Ace\Application::$app)) {
        $homeUrl = route('/');
    }
} catch (\Throwable) {
    $homeUrl = '/';
}

$detail = (!empty($isDebug) && !empty($message))
    ? (string) $message
    : "The page you are looking for has drifted out of orbit or was never created. Let's get you back to safety.";
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex">
    <title>404 &mdash; Lost in space | Ace</title>
    <?= Assets::errorStyles() ?>
</head>
<body class="ace-ui ace-error-page" data-accent="emerald">
    <div class="ace-backdrop" aria-hidden="true"><span class="ace-blob"></span><span class="ace-blob"></span><span class="ace-blob"></span></div>
    <main class="ace-error-shell">
        <section class="ace-error-card" role="alert" aria-labelledby="ace-error-title">
            <div class="ace-error-top">
                <?= Mascot::render('sad', 150, 'I searched every orbit... nothing here.') ?>
            </div>
            <span class="ace-kicker">404 &middot; Not found</span>
            <div class="ace-error-code">404</div>
            <h1 id="ace-error-title">Lost in deep space</h1>
            <p class="ace-error-lede"><?= $esc($detail) ?></p>
            <div class="ace-error-actions">
                <a class="ace-btn ace-btn-primary" href="<?= $esc($homeUrl) ?>">Go to homepage</a>
                <button type="button" class="ace-btn ace-btn-ghost" onclick="window.history.back()">Go back</button>
            </div>
        </section>
    </main>
    <?= Assets::scripts() ?>
</body>
</html>
