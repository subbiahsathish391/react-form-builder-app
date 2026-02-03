<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\FormResponse;
use Illuminate\Database\Eloquent\Factories\Factory;

class FormResponseFactory extends Factory
{
    protected $model = FormResponse::class;

    public function definition(): array
    {
        return [
            'data' => [
                'field_1' => $this->faker->word(),
                'field_2' => $this->faker->email(),
            ],
            'ip_address' => $this->faker->ipv4(),
            'user_agent' => $this->faker->userAgent(),
            'submitted_at' => now(),
        ];
    }
}
