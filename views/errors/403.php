<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= e($code ?? 403) ?> - Forbidden</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            background: linear-gradient(135deg, #080710, #0f172a);
            color: #f8fafc;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            padding: 1.5rem;
        }
        .card {
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-top: 4px solid #f59e0b;
            border-radius: 1rem;
            max-width: 560px;
            width: 100%;
            padding: 2.5rem 2rem;
            text-align: center;
            box-shadow: 0 15px 35px rgba(0, 0, 0, 0.5);
        }
        .code {
            font-size: 4rem;
            font-weight: 800;
            letter-spacing: -0.04em;
            color: #fbbf24;
            line-height: 1;
            margin-bottom: 0.75rem;
        }
        h1 { font-size: 1.35rem; margin-bottom: 0.75rem; }
        p { color: #94a3b8; font-size: 0.95rem; line-height: 1.6; }
        .meta { margin-top: 1.5rem; font-size: 0.75rem; color: #64748b; }
        .badge {
            font-family: monospace;
            background: rgba(255, 255, 255, 0.06);
            padding: 0.15rem 0.45rem;
            border-radius: 0.35rem;
            color: #93c5fd;
        }
        a.btn {
            display: inline-block;
            margin-top: 1.5rem;
            padding: 0.65rem 1.25rem;
            border-radius: 0.5rem;
            background: #f59e0b;
            color: #111827;
            font-weight: 600;
            text-decoration: none;
        }
        a.btn:hover { background: #d97706; }
    </style>
</head>
<body>
    <div class="card">
        <div class="code">403</div>
        <h1>Access Denied</h1>
        <p><?= e(!empty($isDebug) && !empty($message) ? $message : 'You do not have permission to access this resource.') ?></p>
        <a class="btn" href="/">Go Home</a>
        <?php if (!empty($errorId)): ?>
            <div class="meta">Reference: <span class="badge"><?= e($errorId) ?></span></div>
        <?php endif; ?>
    </div>
</body>
</html>
