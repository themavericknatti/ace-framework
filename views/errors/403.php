<?php
/**
 * 403 Forbidden error page.
 *
 * @var int|null $code
 * @var string|null $message
 * @var string|null $errorId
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

$statusCode = (int) ($code ?? 403);
$detail = (!empty($isDebug) && !empty($message))
    ? (string) $message
    : 'You do not have permission to access this resource.';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex">
    <title><?= $esc($statusCode) ?> &mdash; Forbidden | Ace</title>
    <?= Assets::errorStyles() ?>
</head>
<body class="ace-ui ace-error-page" data-accent="amber">
    <div class="ace-backdrop" aria-hidden="true"><span class="ace-blob"></span><span class="ace-blob"></span><span class="ace-blob"></span></div>
    <main class="ace-error-shell">
        <section class="ace-error-card" role="alert" aria-labelledby="ace-error-title">
            <div class="ace-error-top">
                <?= Mascot::render('locked', 150, 'That area is locked to me.') ?>
            </div>
            <span class="ace-kicker">Access denied</span>
            <div class="ace-error-code"><?= $esc($statusCode) ?></div>
            <h1 id="ace-error-title">This door stays shut</h1>
            <p class="ace-error-lede"><?= $esc($detail) ?></p>
            <div class="ace-error-actions">
                <a class="ace-btn ace-btn-primary" href="<?= $esc($homeUrl) ?>">Go to homepage</a>
                <button type="button" class="ace-btn ace-btn-ghost" onclick="window.history.back()">Go back</button>
            </div>
            <?php if (!empty($errorId)): ?>
                <div class="ace-error-meta">
                    <span>Incident reference</span>
                    <code><?= $esc($errorId) ?></code>
                </div>
            <?php endif; ?>
        </section>
    </main>
    <?= Assets::scripts() ?>
</body>
</html>
