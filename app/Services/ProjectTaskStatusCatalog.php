<?php

namespace App\Services;

use App\Models\Project;
use App\Models\ProjectTaskStatus;
use Illuminate\Database\Eloquent\Collection;

class ProjectTaskStatusCatalog
{
    /** @return array<int, array{system_key: string, name: string, category: string, sort_order: int}> */
    public static function defaults(): array
    {
        return [
            [
                'system_key' => ProjectTaskStatus::KEY_NOT_STARTED,
                'name' => 'Nierozpoczęte',
                'category' => ProjectTaskStatus::CATEGORY_TO_DO,
                'sort_order' => 0,
            ],
            [
                'system_key' => ProjectTaskStatus::KEY_NEXT,
                'name' => 'Następne',
                'category' => ProjectTaskStatus::CATEGORY_TO_DO,
                'sort_order' => 1,
            ],
            [
                'system_key' => ProjectTaskStatus::KEY_IN_PROGRESS,
                'name' => 'W trakcie',
                'category' => ProjectTaskStatus::CATEGORY_IN_PROGRESS,
                'sort_order' => 2,
            ],
            [
                'system_key' => ProjectTaskStatus::KEY_COMPLETED,
                'name' => 'Wykonane',
                'category' => ProjectTaskStatus::CATEGORY_COMPLETED,
                'sort_order' => 3,
            ],
        ];
    }

    /** @return Collection<int, ProjectTaskStatus> */
    public function ensureDefaults(Project $project): Collection
    {
        foreach (self::defaults() as $definition) {
            $project->taskStatuses()->updateOrCreate(
                ['system_key' => $definition['system_key']],
                $definition,
            );
        }

        return $project->taskStatuses()->ordered()->get();
    }

    public function default(Project $project, string $key = ProjectTaskStatus::KEY_NOT_STARTED): ProjectTaskStatus
    {
        return $this->ensureDefaults($project)->firstWhere('system_key', $key)
            ?? throw new \RuntimeException("Brak domyślnego statusu zadania: {$key}.");
    }
}
