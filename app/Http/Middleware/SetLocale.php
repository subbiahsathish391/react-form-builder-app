<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $locale = $request->header('X-Locale')
            ?? $request->query('lang')
            ?? $request->header('Accept-Language', config('localization.default_locale'));

        $locale = substr((string) $locale, 0, 2);
        $supported = config('localization.supported_locales', []);

        if (in_array($locale, $supported, true)) {
            app()->setLocale($locale);
        } else {
            app()->setLocale(config('localization.fallback_locale'));
        }

        return $next($request);
    }
}
