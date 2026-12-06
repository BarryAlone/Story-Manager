<?php

namespace App\Models;

use App\Models\Concerns\CleansProjectContextLinks;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class ProjectNote extends Model
{
    use CleansProjectContextLinks;

    protected $fillable = [
        'project_id',
        'title',
        'content',
        'is_pinned',
    ];

    protected function casts(): array
    {
        return [
            'is_pinned' => 'boolean',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function tasks(): BelongsToMany
    {
        return $this->belongsToMany(ProjectTask::class, 'project_note_task')->withTimestamps();
    }

    protected function projectContextSourceType(): ?string
    {
        return ProjectContextLink::SOURCE_NOTE;
    }
}
