<?php

namespace App\Services;

use App\Models\Project;
use App\Models\ProjectContextLink;
use App\Models\ProjectNote;
use App\Models\ProjectTask;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use InvalidArgumentException;

class ProjectContextLinkService
{
    public function __construct(private readonly ProjectContextTargetRegistry $targets) {}

    /** @return array<int, string> */
    public function sourceAliases(): array
    {
        return [ProjectContextLink::SOURCE_NOTE, ProjectContextLink::SOURCE_TASK];
    }

    public function sourceType(Model $source): string
    {
        return match (true) {
            $source instanceof ProjectNote => ProjectContextLink::SOURCE_NOTE,
            $source instanceof ProjectTask => ProjectContextLink::SOURCE_TASK,
            default => throw new InvalidArgumentException('Unsupported context link source model.'),
        };
    }

    /** @param array<int, array{type: string, id: int}> $requestedTargets
     * @return array<int, array{type: string, id: int, title: string}>
     */
    public function sync(Model $source, Project $project, array $requestedTargets): array
    {
        $sourceType = $this->sourceType($source);
        $this->assertSourceProject($source, $project);
        $resolvedTargets = $this->resolveTargets($project, $requestedTargets);

        DB::transaction(function () use ($project, $resolvedTargets, $source, $sourceType): void {
            $query = ProjectContextLink::query()
                ->where('project_id', $project->id)
                ->where('source_type', $sourceType)
                ->where('source_id', $source->getKey());

            $wantedKeys = $resolvedTargets->keys()->all();
            $query->get()->each(function (ProjectContextLink $link) use ($wantedKeys): void {
                $key = $link->target_type.':'.$link->target_id;
                if (! in_array($key, $wantedKeys, true)) {
                    $link->delete();
                }
            });

            $existingKeys = ProjectContextLink::query()
                ->where('project_id', $project->id)
                ->where('source_type', $sourceType)
                ->where('source_id', $source->getKey())
                ->get()
                ->mapWithKeys(fn (ProjectContextLink $link): array => [
                    $link->target_type.':'.$link->target_id => true,
                ]);

            foreach ($resolvedTargets as $key => $target) {
                if ($existingKeys->has($key)) {
                    continue;
                }

                ProjectContextLink::query()->create([
                    'project_id' => $project->id,
                    'source_type' => $sourceType,
                    'source_id' => $source->getKey(),
                    'target_type' => $target['type'],
                    'target_id' => $target['model']->getKey(),
                ]);
            }
        });

        return $this->targetsFor($source, $project);
    }

    /** @return array<int, array{type: string, id: int, title: string}> */
    public function targetsFor(Model $source, Project $project): array
    {
        $sourceType = $this->sourceType($source);
        $this->assertSourceProject($source, $project);
        $links = ProjectContextLink::query()
            ->where('project_id', $project->id)
            ->where('source_type', $sourceType)
            ->where('source_id', $source->getKey())
            ->get(['target_type', 'target_id']);

        $representations = collect();
        foreach ($links->groupBy('target_type') as $type => $typeLinks) {
            if (! $this->targets->supports($type)) {
                continue;
            }

            $models = $this->targets->findManyInProject(
                $project,
                $type,
                $typeLinks->pluck('target_id')->map(fn ($id): int => (int) $id)->all(),
            )->keyBy(fn (Model $model): int => (int) $model->getKey());

            foreach ($typeLinks as $link) {
                $target = $models->get((int) $link->target_id);
                if ($target !== null) {
                    $representations->push($this->targets->represent($target, $type));
                }
            }
        }

        return $representations
            ->sortBy(fn (array $target): string => $target['type'].'\0'.mb_strtolower($target['title']).'\0'.sprintf('%020d', $target['id']))
            ->values()
            ->all();
    }

    /** @param array<int, array{type: string, id: int}> $requestedTargets
     * @return Collection<string, array{type: string, model: Model}>
     */
    private function resolveTargets(Project $project, array $requestedTargets): Collection
    {
        $resolved = collect();

        foreach ($requestedTargets as $index => $requestedTarget) {
            $key = $requestedTarget['type'].':'.$requestedTarget['id'];
            if ($resolved->has($key)) {
                throw ValidationException::withMessages([
                    "targets.{$index}" => ['Ten cel został podany więcej niż raz.'],
                ]);
            }

            $resolved->put($key, [
                'type' => $requestedTarget['type'],
                'model' => $this->targets->findInProject(
                    $project,
                    $requestedTarget['type'],
                    (int) $requestedTarget['id'],
                ),
            ]);
        }

        return $resolved;
    }

    private function assertSourceProject(Model $source, Project $project): void
    {
        if ((int) $source->getAttribute('project_id') !== (int) $project->id) {
            throw new InvalidArgumentException('Context link source does not belong to the project.');
        }
    }
}
