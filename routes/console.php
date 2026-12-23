<?php

/**
 * Scheduled tasks.
 *
 * Run with `php ace schedule:run` (add it to cron) and inspect with
 * `php ace schedule:list`.
 *
 * Available on $schedule:
 *   - call(callable $fn, string $name)    Closures
 *   - command(string $aceCommand)          `php ace <command>`
 *   - exec(string $shellCommand)           Raw shell command
 *
 * Frequencies: everyMinute(), everyFiveMinutes(), everyFifteenMinutes(),
 * everyThirtyMinutes(), hourly(), hourlyAt($minute), daily(), dailyAt('02:30'),
 * twiceDaily(), weekly(), weeklyOn($day, '03:00'), monthly(), monthlyOn($day),
 *   quarterly(), yearly(), weekdays(), cron('0 3 * * *')
 *
 * Modifiers: when(fn() => ...), withoutOverlapping($minutes), timezone('...')
 *
 * @var \Ace\Scheduler $schedule
 * @var string $rootDir
 */

// $schedule->command('queue:work --stop-when-empty')->everyMinute()->withoutOverlapping();

// $schedule->call(function () {
//     \Ace\Cache::flush();
// }, 'Flush application cache')->dailyAt('02:30');

// $schedule->exec('npm run build')->weeklyOn(0, '03:00');
