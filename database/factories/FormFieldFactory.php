<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\FormField;
use Illuminate\Database\Eloquent\Factories\Factory;

class FormFieldFactory extends Factory
{
    protected $model = FormField::class;

    public function definition(): array
    {
        return [
            'name' => $this->faker->unique()->word(),
            'label' => $this->faker->sentence(3),
            'type' => $this->faker->randomElement(['text', 'email', 'number', 'textarea', 'select']),
            'description' => $this->faker->sentence(),
            'required' => $this->faker->boolean(),
            'placeholder' => $this->faker->word(),
            'order' => 0,
            'options' => null,
            'validation_rules' => null,
        ];
    }
}
