<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProjectContextLink extends Model
{
    public const SOURCE_NOTE = 'note';

    public const SOURCE_TASK = 'task';

    public const TARGET_CHARACTER = 'character';

    public const TARGET_CHAPTER = 'chapter';

    public const TARGET_WORLD_ELEMENT = 'world_element';

    protected $fillable = [
        'project_id',
        'source_type',
        'source_id',
        'target_type',
        'target_id',
    ];

    protected function casts(): array
    {
        return [
            'project_id' => 'integer',
            'source_id' => 'integer',
            'target_id' => 'integer',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
