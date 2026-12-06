<?php

namespace App\Models;

use App\Models\Concerns\CleansProjectContextLinks;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class ProjectTask extends Model
{
    use CleansProjectContextLinks;

    protected $fillable = [
        'project_id',
        'project_task_status_id',
        'title',
        'content',
        'is_pinned',
        'completed_at',
        'due_date',
        'reminder_enabled',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'is_pinned' => 'boolean',
            'completed_at' => 'datetime',
            'due_date' => 'date:Y-m-d',
            'reminder_enabled' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function notes(): BelongsToMany
    {
        return $this->belongsToMany(ProjectNote::class, 'project_note_task')->withTimestamps();
    }

    public function status(): BelongsTo
    {
        return $this->belongsTo(ProjectTaskStatus::class, 'project_task_status_id');
    }

    protected function projectContextSourceType(): ?string
    {
        return ProjectContextLink::SOURCE_TASK;
    }
}
