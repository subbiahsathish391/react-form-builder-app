<?php

declare(strict_types=1);

use App\Models\Form;
use App\Models\FormField;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

it('submits a published form response', function (): void {
    $user = User::factory()->create();
    $form = Form::factory()->create([
        'user_id' => $user->id,
        'status' => 'published',
        'published_at' => now(),
    ]);

    FormField::factory()->create([
        'form_id' => $form->id,
        'name' => 'email',
        'label' => 'Email',
        'type' => 'email',
        'required' => true,
    ]);

    $response = $this->postJson("/api/forms/{$form->id}/submit", [
        'email' => 'test@example.com',
    ]);

    $response->assertCreated();
});

it('returns responses for the form owner', function (): void {
    $user = User::factory()->create();
    $form = Form::factory()->create(['user_id' => $user->id]);

    Sanctum::actingAs($user);

    $response = $this->getJson("/api/forms/{$form->id}/responses");

    $response->assertOk();
});
