<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FormField extends Model
{
    use HasFactory;

    protected $fillable = [
        'form_id',
        'name',
        'label',
        'type',
        'description',
        'options',
        'validation_rules',
        'required',
        'placeholder',
        'order',
        'metadata',
    ];

    protected $casts = [
        'options' => 'json',
        'validation_rules' => 'json',
        'required' => 'boolean',
        'metadata' => 'json',
    ];

    public function form(): BelongsTo
    {
        return $this->belongsTo(Form::class);
    }

    public function getValidationRules(): array
    {
        $rules = [];

        if ($this->required) {
            $rules[] = 'required';
        } else {
            $rules[] = 'nullable';
        }

        $rules[] = match ($this->type) {
            'email' => 'email',
            'number' => 'numeric',
            'date' => 'date',
            'time' => 'date_format:H:i',
            'file' => 'file|mimes:pdf,doc,docx,xls,xlsx',
            default => 'string',
        };

        if (is_array($this->validation_rules)) {
            $rules = array_merge($rules, $this->validation_rules);
        }

        return [$this->name => implode('|', $rules)];
    }
}
