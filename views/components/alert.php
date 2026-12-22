@props(['type' => 'info', 'title' => null])

@php
    $alertIcons = [
        'success' => '✓',
        'error' => '✕',
        'warning' => '!',
        'info' => 'i',
    ];
    $alertIcon = $alertIcons[$type] ?? $alertIcons['info'];
@endphp

<div class="@class(['ace-alert', 'ace-alert-' . $type])" role="alert">
    <span class="ace-alert-icon" aria-hidden="true">{{ $alertIcon }}</span>
    <div class="ace-alert-body">
        @if($title)
            <strong>{{ $title }}</strong>
        @endif
        <div>{!! $slot ?? '' !!}</div>
    </div>
</div>
