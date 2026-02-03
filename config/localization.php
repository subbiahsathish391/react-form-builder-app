<?php

declare(strict_types=1);

return [
    'fallback_locale' => env('FALLBACK_LOCALE', 'en'),
    'supported_locales' => ['en', 'es', 'fr', 'de'],
    'default_locale' => env('APP_LOCALE', 'en'),
];
