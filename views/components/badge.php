@props(['tone' => 'indigo'])

<span class="@class(['ace-badge', 'ace-badge-' . $tone])">{!! $slot ?? '' !!}</span>
