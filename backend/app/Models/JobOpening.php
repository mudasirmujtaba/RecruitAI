<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class JobOpening extends Model
{
    protected $fillable = [
        'title',
        'department',
        'description',
        'requirements',
        'required_skills',
        'status',
        'created_by',
    ];

    public function applications(): HasMany
    {
        return $this->hasMany(Application::class);
    }

    public function assessment(): HasOne
    {
        return $this->hasOne(Assessment::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function requiredSkillsList(): array
    {
        return array_values(array_filter(array_map('trim', explode(',', $this->required_skills))));
    }
}
