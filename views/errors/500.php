<?php
/**
 * 500 Internal Server Error page.
 *
 * @var \Throwable|null $exception
 * @var string|null $message
 * @var int|null $code
 * @var string|null $file
 * @var int|null $line
 * @var string|null $trace
 * @var string|null $errorId
 * @var array<int, array{title?: string, action?: string}>|null $hints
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

$statusCode = (int) ($code ?? 500);
$isDebugMode = !empty($isDebug);

$resolvedHints = [];
if (isset($hints)) {
    $rawHints = (is_object($hints) && method_exists($hints, 'unwrap')) ? $hints->unwrap() : $hints;
    if (is_iterable($rawHints)) {
        foreach ($rawHints as $hint) {
            if (is_object($hint) && method_exists($hint, 'unwrap')) {
                $hint = $hint->unwrap();
            }
            if (is_array($hint)) {
                $resolvedHints[] = $hint;
            } elseif (is_object($hint)) {
                $resolvedHints[] = [
                    'title' => $hint->title ?? '',
                    'action' => $hint->action ?? '',
                ];
            }
        }
    }
}
$hints = $resolvedHints;

$exceptionClass = '';
$exceptionMessage = (string) ($message ?? 'An unexpected engine failure occurred on our server.');

if (isset($exception) && is_object($exception)) {
    $exceptionClass = get_class($exception);
    if (method_exists($exception, 'getMessage')) {
        $exceptionMessage = (string) $exception->getMessage();
    }
    if (empty($file) && method_exists($exception, 'getFile')) {
        $file = $exception->getFile();
    }
    if (empty($line) && method_exists($exception, 'getLine')) {
        $line = $exception->getLine();
    }
    if (empty($trace) && method_exists($exception, 'getTraceAsString')) {
        $trace = $exception->getTraceAsString();
    }
}

$displayMessage = $isDebugMode
    ? $exceptionMessage
    : 'An internal server error occurred. The incident has been logged for our team.';
$cardClass = ($isDebugMode && (isset($exception) || !empty($hints)))
    ? 'ace-error-card ace-error-card-wide'
    : 'ace-error-card';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex">
    <title><?= $esc($statusCode) ?> &mdash; Server error | Ace</title>
    <?= Assets::errorStyles() ?>
</head>
<body class="ace-ui ace-error-page" data-accent="rose">
    <div class="ace-backdrop" aria-hidden="true"><span class="ace-blob"></span><span class="ace-blob"></span><span class="ace-blob"></span></div>
    <main class="ace-error-shell">
        <section class="<?= $cardClass ?>" role="alert" aria-labelledby="ace-error-title">
            <div class="ace-error-top">
                <?= Mascot::render('error', 150, 'Bzzt! Something went sideways.') ?>
            </div>
            <span class="ace-kicker">Internal server error</span>
            <div class="ace-error-code"><?= $esc($statusCode) ?></div>
            <h1 id="ace-error-title">Something snapped in the engine</h1>
            <p class="ace-error-lede"><?= $esc($displayMessage) ?></p>

            <?php if (!empty($errorId)): ?>
                <div class="ace-error-meta">
                    <span>Incident reference</span>
                    <code><?= $esc($errorId) ?></code>
                </div>
            <?php endif; ?>

            <?php if (!empty($hints)): ?>
                <details class="ace-info-panel"<?= $isDebugMode ? ' open' : '' ?>>
                    <summary><span aria-hidden="true">&#128161;</span> Deployment troubleshooting hints</summary>
                    <div class="ace-info-body">
                        <?php foreach ($hints as $hint): ?>
                            <div class="ace-hint">
                                <span aria-hidden="true">&#9873;</span>
                                <div>
                                    <div class="ace-hint-title"><?= $esc($hint['title'] ?? 'Hint') ?></div>
                                    <div class="ace-hint-text"><?= $esc($hint['action'] ?? '') ?></div>
                                </div>
                            </div>
                        <?php endforeach; ?>
                    </div>
                </details>
            <?php endif; ?>

            <?php if ($isDebugMode && isset($exception)): ?>
                <details class="ace-info-panel" open>
                    <summary><span aria-hidden="true">&#128027;</span> Framework debugger</summary>
                    <div class="ace-info-body">
                        <dl class="ace-kv">
                            <dt>Exception</dt>
                            <dd><?= $esc($exceptionClass !== '' ? $exceptionClass : 'Error') ?></dd>
                            <dt>Message</dt>
                            <dd><?= $esc($exceptionMessage) ?></dd>
                            <dt>Location</dt>
                            <dd><?= $esc((string) ($file ?? '')) ?> : <?= $esc((string) ($line ?? '')) ?></dd>
                            <?php if (!empty($errorId)): ?>
                                <dt>Incident</dt>
                                <dd><?= $esc($errorId) ?></dd>
                            <?php endif; ?>
                        </dl>
                        <div class="ace-trace-toolbar">
                            <span class="ace-trace-title">Stack trace</span>
                            <button type="button" class="ace-chip-btn" data-ace-copy="#ace-stack-trace">Copy trace</button>
                        </div>
                        <pre class="ace-trace" id="ace-stack-trace"><?= $esc((string) ($trace ?? '')) ?></pre>
                    </div>
                </details>
            <?php endif; ?>

            <div class="ace-error-actions">
                <a class="ace-btn ace-btn-primary" href="<?= $esc($homeUrl) ?>">Go to homepage</a>
                <button type="button" class="ace-btn ace-btn-ghost" onclick="window.location.reload()">Retry request</button>
            </div>
        </section>
    </main>
    <?= Assets::scripts() ?>
</body>
</html>
