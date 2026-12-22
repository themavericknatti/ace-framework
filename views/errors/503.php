<?php
/**
 * 503 Service Unavailable / maintenance page.
 *
 * @var string|null $message
 */

use Ace\Ui\Assets;
use Ace\Ui\Mascot;

$esc = static function (mixed $value): string {
    if (function_exists('e')) {
        return e((string) $value);
    }
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
};

$detail = (string) ($message ?? 'We are performing scheduled maintenance. Please check back shortly.');
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex">
    <title>503 &mdash; Under maintenance | Ace</title>
    <?= Assets::errorStyles() ?>
</head>
<body class="ace-ui ace-error-page" data-accent="amber">
    <div class="ace-backdrop" aria-hidden="true"><span class="ace-blob"></span><span class="ace-blob"></span><span class="ace-blob"></span></div>
    <main class="ace-error-shell">
        <section class="ace-error-card" role="alert" aria-labelledby="ace-error-title">
            <div class="ace-error-top">
                <?= Mascot::render('sleep', 150, 'Taking a quick maintenance nap...') ?>
            </div>
            <span class="ace-kicker">Scheduled maintenance</span>
            <div class="ace-error-code">503</div>
            <h1 id="ace-error-title">We'll be back soon</h1>
            <p class="ace-error-lede"><?= $esc($detail) ?></p>
            <div class="ace-error-actions">
                <button type="button" class="ace-btn ace-btn-primary" onclick="window.location.reload()">Refresh page</button>
            </div>
        </section>
    </main>
    <?= Assets::scripts() ?>
</body>
</html>
