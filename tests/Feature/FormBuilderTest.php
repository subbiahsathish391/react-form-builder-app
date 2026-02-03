<?php

declare(strict_types=1);

use App\Models\Form;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

it('creates a form for authenticated user', function (): void {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $response = $this->postJson('/api/forms', [
        'title' => 'Customer Survey',
        'description' => 'Feedback form',
        'status' => 'draft',
    ]);

    $response->assertCreated();
    expect(Form::count())->toBe(1);
    expect(Form::first()?->user_id)->toBe($user->id);
});

it('rejects unauthenticated form creation', function (): void {
    $response = $this->postJson('/api/forms', [
        'title' => 'Public Form',
    ]);

    $response->assertStatus(401);
});
