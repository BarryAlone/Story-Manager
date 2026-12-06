<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectContextLink;
use App\Models\ProjectNote;
use App\Models\ProjectTask;
use App\Services\ProjectContextLinkService;
use App\Services\ProjectContextTargetRegistry;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class ProjectContextLinkController extends Controller
{
    private const DEFAULT_SEARCH_LIMIT = 20;

    private const MAX_SEARCH_LIMIT = 100;

    public function __construct(
        private readonly ProjectContextTargetRegistry $targets,
        private readonly ProjectContextLinkService $links,
    ) {}

    public function targets(Request $request, Project $project): JsonResponse
    {
        Gate::authorize('view', $project);
        $validated = $request->validate([
            'search' => ['sometimes', 'nullable', 'string', 'max:128'],
            'types' => ['sometimes', 'array', 'min:1'],
            'types.*' => ['required', 'string', 'distinct', Rule::in($this->targets->aliases())],
            'limit' => ['sometimes', 'integer', 'min:1', 'max:'.self::MAX_SEARCH_LIMIT],
        ]);
        $types = $validated['types'] ?? $this->targets->aliases();
        $search = array_key_exists('search', $validated)
            ? trim((string) $validated['search'])
            : null;
        $limit = (int) ($validated['limit'] ?? self::DEFAULT_SEARCH_LIMIT);
        $results = collect();

        foreach ($types as $type) {
            $query = $this->targets->queryForProject($project, $type);
            $this->targets->applySearch($query, $type, $search);

            $query
                ->orderBy($this->targets->titleColumn($type))
                ->orderBy('id')
                ->limit($limit)
                ->get()
                ->each(fn (Model $target) => $results->push($this->targets->represent($target, $type)));
        }

        $sorted = $results
            ->sortBy(fn (array $target): string => $target['type'].'\0'.mb_strtolower($target['title']).'\0'.sprintf('%020d', $target['id']))
            ->take($limit)
            ->values();

        return response()->json($sorted);
    }

    public function noteLinks(ProjectNote $projectNote): JsonResponse
    {
        Gate::authorize('view', $projectNote);

        return response()->json($this->links->targetsFor($projectNote, $projectNote->project));
    }

    public function syncNoteLinks(Request $request, ProjectNote $projectNote): JsonResponse
    {
        Gate::authorize('update', $projectNote);

        return response()->json($this->links->sync(
            $projectNote,
            $projectNote->project,
            $this->validatedTargets($request),
        ));
    }

    public function taskLinks(ProjectTask $projectTask): JsonResponse
    {
        Gate::authorize('view', $projectTask);

        return response()->json($this->links->targetsFor($projectTask, $projectTask->project));
    }

    public function syncTaskLinks(Request $request, ProjectTask $projectTask): JsonResponse
    {
        Gate::authorize('update', $projectTask);

        return response()->json($this->links->sync(
            $projectTask,
            $projectTask->project,
            $this->validatedTargets($request),
        ));
    }

    public function backlinks(Request $request, Project $project): JsonResponse
    {
        Gate::authorize('view', $project);
        $validated = $request->validate([
            'target_type' => ['required', 'string', Rule::in($this->targets->aliases())],
            'target_id' => ['required', 'integer', 'min:1'],
            'source_type' => ['sometimes', 'string', Rule::in($this->links->sourceAliases())],
        ]);
        $targetType = $validated['target_type'];
        $targetId = (int) $validated['target_id'];
        $sourceType = $validated['source_type'] ?? null;
        $this->targets->findInProject($project, $targetType, $targetId);

        $linkQuery = ProjectContextLink::query()
            ->where('project_id', $project->id)
            ->where('target_type', $targetType)
            ->where('target_id', $targetId);

        $notes = collect();
        if ($sourceType === null || $sourceType === ProjectContextLink::SOURCE_NOTE) {
            $noteIds = (clone $linkQuery)
                ->where('source_type', ProjectContextLink::SOURCE_NOTE)
                ->pluck('source_id');
            $notes = $project->projectNotes()
                ->whereKey($noteIds)
                ->orderByDesc('is_pinned')
                ->orderByDesc('updated_at')
                ->orderBy('id')
                ->get()
                ->map(fn (ProjectNote $note): array => [
                    'id' => $note->id,
                    'title' => $note->title,
                    'is_pinned' => $note->is_pinned,
                    'updated_at' => $note->updated_at,
                ]);
        }

        $tasks = collect();
        if ($sourceType === null || $sourceType === ProjectContextLink::SOURCE_TASK) {
            $taskIds = (clone $linkQuery)
                ->where('source_type', ProjectContextLink::SOURCE_TASK)
                ->pluck('source_id');
            $tasks = $project->tasks()
                ->whereKey($taskIds)
                ->orderByDesc('is_pinned')
                ->orderByDesc('updated_at')
                ->orderBy('id')
                ->get()
                ->map(fn (ProjectTask $task): array => [
                    'id' => $task->id,
                    'title' => $task->title,
                    'completed_at' => $task->completed_at,
                    'due_date' => $task->due_date?->format('Y-m-d'),
                    'updated_at' => $task->updated_at,
                ]);
        }

        return response()->json([
            'notes' => $notes->values(),
            'tasks' => $tasks->values(),
        ]);
    }

    /** @return array<int, array{type: string, id: int}> */
    private function validatedTargets(Request $request): array
    {
        return $request->validate([
            'targets' => ['present', 'array', 'max:100'],
            'targets.*' => ['required', 'array:type,id'],
            'targets.*.type' => ['required', 'string', Rule::in($this->targets->aliases())],
            'targets.*.id' => ['required', 'integer', 'min:1'],
        ])['targets'];
    }
}
