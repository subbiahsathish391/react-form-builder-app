<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;

Route::get('/', function (): \Illuminate\View\View {
    return view('app');
})->name('home');

Route::get('/forms/{slug}', function (string $slug): \Illuminate\View\View {
    $form = \App\Models\Form::where('slug', $slug)
        ->where('status', 'published')
        ->with('fields')
        ->firstOrFail();

    return view('form-renderer', ['form' => $form]);
})->name('forms.show');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/dashboard', function (): \Illuminate\View\View {
        return view('app');
    })->name('dashboard');
});
