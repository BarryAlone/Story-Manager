<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProjectTaskStatus extends Model
{
    public const CATEGORY_TO_DO = 'to_do';

    public const CATEGORY_IN_PROGRESS = 'in_progress';

    public const CATEGORY_COMPLETED = 'completed';

    public const KEY_NOT_STARTED = 'not_started';

    public const KEY_NEXT = 'next';

    public const KEY_IN_PROGRESS = 'in_progress';

    public const KEY_COMPLETED = 'completed';

    protected $fillable = [
        'project_id',
        'system_key',
        'name',
        'category',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(ProjectTask::class);
    }

    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort_order')->orderBy('id');
    }
}
