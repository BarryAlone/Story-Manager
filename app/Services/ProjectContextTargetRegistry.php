<?php

namespace App\Services;

use App\Models\Chapter;
use App\Models\Character;
use App\Models\Project;
use App\Models\ProjectContextLink;
use App\Models\WorldElement;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use InvalidArgumentException;

class ProjectContextTargetRegistry
{
    /** @return array<string, class-string<Model>> */
    public function types(): array
    {
        return [
            ProjectContextLink::TARGET_CHARACTER => Character::class,
            ProjectContextLink::TARGET_CHAPTER => Chapter::class,
            ProjectContextLink::TARGET_WORLD_ELEMENT => WorldElement::class,
        ];
    }

    /** @return array<int, string> */
    public function aliases(): array
    {
        return array_keys($this->types());
    }

    public function supports(string $type): bool
    {
        return array_key_exists($type, $this->types());
    }

    public function findInProject(Project $project, string $type, int $id): Model
    {
        $target = $this->queryForProject($project, $type)->find($id);

        if ($target === null) {
            throw (new ModelNotFoundException)->setModel($this->modelFor($type), [$id]);
        }

        return $target;
    }

    /** @param array<int, int> $ids
     * @return Collection<int, Model>
     */
    public function findManyInProject(Project $project, string $type, array $ids): Collection
    {
        if ($ids === []) {
            return new Collection;
        }

        return $this->queryForProject($project, $type)
            ->whereKey($ids)
            ->get();
    }

    /** @return Builder<Model> */
    public function queryForProject(Project $project, string $type): Builder
    {
        $model = $this->modelFor($type);
        $query = $model::query();

        return match ($type) {
            ProjectContextLink::TARGET_CHARACTER,
            ProjectContextLink::TARGET_CHAPTER => $query->where('project_id', $project->id),
            ProjectContextLink::TARGET_WORLD_ELEMENT => $query->whereHas(
                'worldElementCategory',
                fn (Builder $categoryQuery) => $categoryQuery->where('project_id', $project->id)
            ),
        };
    }

    /** @return Builder<Model> */
    public function applySearch(Builder $query, string $type, ?string $search): Builder
    {
        if ($search === null || $search === '') {
            return $query;
        }

        $column = $this->titleColumn($type);

        return $query->whereLike($column, '%'.$search.'%', false);
    }

    public function title(Model $target, string $type): string
    {
        $column = $this->titleColumn($type);

        return (string) $target->getAttribute($column);
    }

    /** @return array{type: string, id: int, title: string} */
    public function represent(Model $target, string $type): array
    {
        return [
            'type' => $type,
            'id' => (int) $target->getKey(),
            'title' => $this->title($target, $type),
        ];
    }

    public function titleColumn(string $type): string
    {
        return match ($type) {
            ProjectContextLink::TARGET_CHARACTER,
            ProjectContextLink::TARGET_WORLD_ELEMENT => 'name',
            ProjectContextLink::TARGET_CHAPTER => 'name',
            default => throw new InvalidArgumentException("Unsupported context target type [{$type}]."),
        };
    }

    /** @return class-string<Model> */
    private function modelFor(string $type): string
    {
        return $this->types()[$type]
            ?? throw new InvalidArgumentException("Unsupported context target type [{$type}].");
    }
}
