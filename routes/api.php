<?php

declare(strict_types=1);

use App\Http\Controllers\Api\FormBuilderController;
use App\Http\Controllers\Api\FormResponseController;
use App\Http\Controllers\Api\AuthController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function (): void {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::middleware('auth:sanctum')->group(function (): void {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
    });
});

// Public form submission
Route::post('forms/{form}/submit', [FormResponseController::class, 'submit']);

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('forms', [FormBuilderController::class, 'index']);
    Route::get('forms/{form}', [FormBuilderController::class, 'show']);
    Route::post('forms', [FormBuilderController::class, 'store']);
    Route::put('forms/{form}', [FormBuilderController::class, 'update']);
    Route::delete('forms/{form}', [FormBuilderController::class, 'destroy']);
    Route::get('forms/{form}/fields/{field}', [FormBuilderController::class, 'getField']);
    Route::post('forms/{form}/fields', [FormBuilderController::class, 'addField']);
    Route::put('forms/{form}/fields/{field}', [FormBuilderController::class, 'updateField']);
    Route::delete('forms/{form}/fields/{field}', [FormBuilderController::class, 'deleteField']);
    Route::post('forms/{form}/fields/reorder', [FormBuilderController::class, 'reorderFields']);

    Route::get('forms/{form}/responses', [FormResponseController::class, 'getResponses']);
    Route::get('forms/{form}/responses/{response}', [FormResponseController::class, 'showResponse']);
    Route::get('forms/{form}/statistics', [FormResponseController::class, 'getStatistics']);
    Route::get('forms/{form}/responses/export/csv', [FormResponseController::class, 'exportResponses']);
});
