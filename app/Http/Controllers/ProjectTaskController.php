<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectContextLink;
use App\Models\ProjectNote;
use App\Models\ProjectTask;
use App\Models\ProjectTaskStatus;
use App\Services\ChapterContentSanitizer;
use App\Services\ProjectContextTargetRegistry;
use App\Services\ProjectTaskStatusCatalog;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ProjectTaskController extends Controller
{
    private const TITLE_MAX_LENGTH = 500;

    public function __construct(
        private readonly ChapterContentSanitizer $contentSanitizer,
        private readonly ProjectTaskStatusCatalog $statusCatalog,
        private readonly ProjectContextTargetRegistry $contextTargets,
    ) {}

    public function index(Request $request, Project $project): JsonResponse
    {
        Gate::authorize('view', $project);
        $this->statusCatalog->ensureDefaults($project);
        $validated = $request->validate([
            'status' => ['sometimes', Rule::in(['all', 'active', 'completed'])],
            'project_note_id' => ['sometimes', 'integer'],
            'context_target_type' => [
                'required_with:context_target_id',
                'string',
                Rule::in($this->contextTargets->aliases()),
            ],
            'context_target_id' => ['required_with:context_target_type', 'integer', 'min:1'],
        ]);
        $noteId = null;
        $contextTarget = null;

        if (array_key_exists('project_note_id', $validated)) {
            $noteId = $this->resolveNote($project, (int) $validated['project_note_id'])->id;
        }
        if (isset($validated['context_target_type'], $validated['context_target_id'])) {
            $contextTarget = [
                'type' => $validated['context_target_type'],
                'id' => (int) $validated['context_target_id'],
            ];
            $this->contextTargets->findInProject($project, $contextTarget['type'], $contextTarget['id']);
        }

        return response()->json($this->tasksFor(
            $project,
            $validated['status'] ?? 'all',
            $noteId,
            $contextTarget,
        ));
    }

    public function store(Request $request, Project $project): JsonResponse
    {
        Gate::authorize('update', $project);
        $validated = $this->normalizePayload(
            $request->validate($this->rules(partial: false)),
            $project,
        );
        $validated = $this->normalizeReminder($validated);
        $noteIds = $validated['project_note_ids'] ?? [];
        unset($validated['project_note_ids']);
        $status = array_key_exists('project_task_status_id', $validated)
            ? $this->resolveStatus($project, (int) $validated['project_task_status_id'])
            : $this->statusCatalog->default($project);
        $validated['is_pinned'] ??= false;
        $validated['project_task_status_id'] = $status->id;
        $validated['completed_at'] = $this->isCompletedStatus($status) ? now() : null;

        $task = DB::transaction(function () use ($noteIds, $project, $status, $validated): ProjectTask {
            $sortOrder = ($project->tasks()
                ->where('project_task_status_id', $status->id)
                ->lockForUpdate()
                ->max('sort_order') ?? -1) + 1;

            $task = $project->tasks()->create([
                ...$validated,
                'sort_order' => $sortOrder,
            ]);
            $task->notes()->sync($noteIds);

            return $task;
        });

        return response()->json($this->taskResponse($task), 201);
    }

    public function show(ProjectTask $projectTask): JsonResponse
    {
        Gate::authorize('view', $projectTask);
        $this->ensureTaskStatus($projectTask);

        return response()->json($this->taskResponse($projectTask));
    }

    public function update(Request $request, ProjectTask $projectTask): JsonResponse
    {
        Gate::authorize('update', $projectTask);
        $validated = $this->normalizePayload(
            $request->validate($this->rules(partial: true)),
            $projectTask->project,
        );
        $validated = $this->normalizeReminder($validated, $projectTask);
        $noteIds = array_key_exists('project_note_ids', $validated)
            ? $validated['project_note_ids']
            : null;
        unset($validated['project_note_ids']);
        $targetStatus = array_key_exists('project_task_status_id', $validated)
            ? $this->resolveStatus($projectTask->project, (int) $validated['project_task_status_id'])
            : null;

        $task = DB::transaction(function () use ($noteIds, $projectTask, $targetStatus, $validated): ProjectTask {
            $lockedTask = ProjectTask::query()->lockForUpdate()->findOrFail($projectTask->id);
            if ($targetStatus !== null && $lockedTask->project_task_status_id !== $targetStatus->id) {
                $validated['sort_order'] = $this->nextSortOrder($lockedTask, $targetStatus);
                $validated['completed_at'] = $this->isCompletedStatus($targetStatus)
                    ? ($lockedTask->completed_at ?? now())
                    : null;
            }
            $lockedTask->update($validated);
            if ($noteIds !== null) {
                $lockedTask->notes()->sync($noteIds);
            }

            return $lockedTask->refresh();
        });

        return response()->json($this->taskResponse($task));
    }

    public function setCompletion(Request $request, ProjectTask $projectTask): JsonResponse
    {
        Gate::authorize('update', $projectTask);
        $validated = $request->validate([
            'is_completed' => ['required', 'boolean'],
        ]);
        $statusKey = $validated['is_completed']
            ? ProjectTaskStatus::KEY_COMPLETED
            : ProjectTaskStatus::KEY_NOT_STARTED;
        $targetStatus = $this->statusCatalog->default($projectTask->project, $statusKey);

        $task = DB::transaction(function () use ($projectTask, $targetStatus): ProjectTask {
            $lockedTask = ProjectTask::query()->lockForUpdate()->findOrFail($projectTask->id);
            if ($lockedTask->project_task_status_id === $targetStatus->id) {
                return $lockedTask;
            }
            $lockedTask->update([
                'project_task_status_id' => $targetStatus->id,
                'completed_at' => $this->isCompletedStatus($targetStatus) ? now() : null,
                'sort_order' => $this->nextSortOrder($lockedTask, $targetStatus),
            ]);

            return $lockedTask->refresh();
        });

        return response()->json($this->taskResponse($task));
    }

    public function reorder(Request $request, Project $project): JsonResponse
    {
        Gate::authorize('update', $project);
        $validated = $request->validate([
            'project_task_status_id' => ['required', 'integer'],
            'task_ids' => ['present', 'array'],
            'task_ids.*' => ['required', 'integer', 'distinct'],
        ]);
        $taskStatus = $this->resolveStatus($project, (int) $validated['project_task_status_id']);
        $requestedIds = array_map('intval', $validated['task_ids']);
        $scopeIds = $project->tasks()
            ->where('project_task_status_id', $taskStatus->id)
            ->pluck('id')
            ->map(fn ($id): int => (int) $id)
            ->all();
        $this->assertCompleteOrder($requestedIds, $scopeIds);

        DB::transaction(function () use ($project, $requestedIds, $taskStatus): void {
            $lockedIds = $project->tasks()
                ->where('project_task_status_id', $taskStatus->id)
                ->lockForUpdate()
                ->pluck('id')
                ->map(fn ($id): int => (int) $id)
                ->all();
            $this->assertCompleteOrder($requestedIds, $lockedIds, changed: true);

            foreach ($requestedIds as $sortOrder => $taskId) {
                ProjectTask::query()
                    ->where('project_id', $project->id)
                    ->where('project_task_status_id', $taskStatus->id)
                    ->whereKey($taskId)
                    ->update(['sort_order' => $sortOrder]);
            }
        });

        return response()->json($this->tasksForStatus($project, $taskStatus));
    }

    public function destroy(ProjectTask $projectTask): Response
    {
        Gate::authorize('delete', $projectTask);
        DB::transaction(fn () => $projectTask->delete());

        return response()->noContent();
    }

    /** @return array<string, array<int, string>> */
    private function rules(bool $partial): array
    {
        return [
            'title' => [$partial ? 'sometimes' : 'required', 'string', 'max:'.self::TITLE_MAX_LENGTH],
            'content' => ['sometimes', 'nullable', 'string', 'max:'.ChapterContentSanitizer::MAX_CONTENT_LENGTH],
            'is_pinned' => ['sometimes', 'boolean'],
            'due_date' => ['sometimes', 'nullable', 'date_format:Y-m-d'],
            'reminder_enabled' => ['sometimes', 'boolean'],
            'project_note_ids' => ['sometimes', 'array'],
            'project_note_ids.*' => ['required', 'integer', 'distinct'],
            'project_task_status_id' => ['sometimes', 'integer'],
        ];
    }

    /** @param array<string, mixed> $validated
     * @return array<string, mixed>
     */
    private function normalizePayload(array $validated, Project $project): array
    {
        if (array_key_exists('title', $validated)) {
            $validated['title'] = trim($validated['title']);
            if ($validated['title'] === '') {
                throw ValidationException::withMessages([
                    'title' => ['Tytuł zadania jest wymagany.'],
                ]);
            }
        }

        if (array_key_exists('content', $validated)) {
            $validated['content'] = $this->contentSanitizer->sanitize($validated['content']);
        }

        if (array_key_exists('project_note_ids', $validated)) {
            $validated['project_note_ids'] = array_map(
                fn (int $noteId, int $index): int => $this->resolveNote($project, $noteId, $index)->id,
                array_map('intval', $validated['project_note_ids']),
                array_keys($validated['project_note_ids']),
            );
        }

        return $validated;
    }

    /** @param array<string, mixed> $validated
     * @return array<string, mixed>
     */
    private function normalizeReminder(array $validated, ?ProjectTask $task = null): array
    {
        $dueDateWasSubmitted = array_key_exists('due_date', $validated);
        $reminderWasSubmitted = array_key_exists('reminder_enabled', $validated);
        $dueDate = $dueDateWasSubmitted
            ? $validated['due_date']
            : $task?->due_date;
        $reminderEnabled = $reminderWasSubmitted
            ? $validated['reminder_enabled']
            : ($task?->reminder_enabled ?? false);

        if ($dueDate === null) {
            if ($reminderEnabled && ($task === null || ! $dueDateWasSubmitted)) {
                throw ValidationException::withMessages([
                    'reminder_enabled' => ['Najpierw ustaw termin zadania.'],
                ]);
            }

            if ($dueDateWasSubmitted || $task === null) {
                $validated['reminder_enabled'] = false;
            }

            return $validated;
        }

        return $validated;
    }

    private function resolveNote(Project $project, int $noteId, ?int $index = null): ProjectNote
    {
        $note = ProjectNote::query()->findOrFail($noteId);
        Gate::authorize('view', $note);

        if ($note->project_id !== $project->id) {
            throw ValidationException::withMessages([
                $index === null ? 'project_note_id' : "project_note_ids.{$index}" => [
                    'Notatka musi należeć do tego samego projektu co zadanie.',
                ],
            ]);
        }

        return $note;
    }

    private function resolveStatus(Project $project, int $statusId): ProjectTaskStatus
    {
        $this->statusCatalog->ensureDefaults($project);
        $status = $project->taskStatuses()->find($statusId);
        if ($status === null) {
            throw ValidationException::withMessages([
                'project_task_status_id' => ['Status musi należeć do tego samego projektu co zadanie.'],
            ]);
        }

        return $status;
    }

    private function ensureTaskStatus(ProjectTask $task): void
    {
        if ($task->project_task_status_id !== null) {
            return;
        }
        $key = $task->completed_at === null
            ? ProjectTaskStatus::KEY_NOT_STARTED
            : ProjectTaskStatus::KEY_COMPLETED;
        $task->update([
            'project_task_status_id' => $this->statusCatalog->default($task->project, $key)->id,
        ]);
        $task->refresh();
    }

    private function isCompletedStatus(ProjectTaskStatus $status): bool
    {
        return $status->category === ProjectTaskStatus::CATEGORY_COMPLETED;
    }

    private function nextSortOrder(ProjectTask $task, ProjectTaskStatus $status): int
    {
        return (ProjectTask::query()
            ->where('project_id', $task->project_id)
            ->where('project_task_status_id', $status->id)
            ->whereKeyNot($task->id)
            ->lockForUpdate()
            ->max('sort_order') ?? -1) + 1;
    }

    /** @param array<int, int> $requestedIds
     * @param  array<int, int>  $scopeIds
     */
    private function assertCompleteOrder(array $requestedIds, array $scopeIds, bool $changed = false): void
    {
        $sortedRequestedIds = $requestedIds;
        $sortedScopeIds = $scopeIds;
        sort($sortedRequestedIds);
        sort($sortedScopeIds);
        if ($sortedRequestedIds === $sortedScopeIds) {
            return;
        }

        throw ValidationException::withMessages([
            'task_ids' => [$changed
                ? 'Lista zadań zmieniła się. Odśwież dane i spróbuj ponownie.'
                : 'Kolejność musi zawierać dokładnie wszystkie zadania wybranego statusu.'],
        ]);
    }

    private function applyStatusScope(Builder|Relation $query, string $status): Builder|Relation
    {
        return match ($status) {
            'active' => $query->whereHas('status', fn (Builder $statusQuery) => $statusQuery
                ->where('category', '!=', ProjectTaskStatus::CATEGORY_COMPLETED)),
            'completed' => $query->whereHas('status', fn (Builder $statusQuery) => $statusQuery
                ->where('category', ProjectTaskStatus::CATEGORY_COMPLETED)),
            default => $query,
        };
    }

    /** @return array<int, array<string, mixed>> */
    private function tasksFor(
        Project $project,
        string $status,
        ?int $noteId = null,
        ?array $contextTarget = null,
    ): array {
        $query = $project->tasks()->with(['notes:id,title', 'status']);
        $this->applyStatusScope($query, $status);
        if ($noteId !== null) {
            $query->whereHas('notes', fn (Builder $noteQuery) => $noteQuery->whereKey($noteId));
        }
        if ($contextTarget !== null) {
            $query->whereIn('project_tasks.id', ProjectContextLink::query()
                ->select('source_id')
                ->where('project_id', $project->id)
                ->where('source_type', ProjectContextLink::SOURCE_TASK)
                ->where('target_type', $contextTarget['type'])
                ->where('target_id', $contextTarget['id']));
        }

        return $query->get()
            ->sortBy(fn (ProjectTask $task): string => sprintf(
                '%01d-%010d-%010d-%010d',
                $task->is_pinned ? 0 : 1,
                $task->status?->sort_order ?? PHP_INT_MAX,
                $task->sort_order,
                $task->id,
            ))
            ->map(fn (ProjectTask $task): array => $this->taskResponse($task))
            ->values()
            ->all();
    }

    /** @return array<int, array<string, mixed>> */
    private function tasksForStatus(Project $project, ProjectTaskStatus $status): array
    {
        return $project->tasks()
            ->where('project_task_status_id', $status->id)
            ->with(['notes:id,title', 'status'])
            ->orderByDesc('is_pinned')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (ProjectTask $task): array => $this->taskResponse($task))
            ->all();
    }

    /** @return array<string, mixed> */
    private function taskResponse(ProjectTask $task): array
    {
        $task->loadMissing(['notes:id,title', 'status']);

        $notes = $task->notes
            ->sortBy('id')
            ->values()
            ->map(fn (ProjectNote $note): array => [
                'id' => $note->id,
                'title' => $note->title,
            ])
            ->all();

        return [
            'id' => $task->id,
            'project_id' => $task->project_id,
            'project_note_ids' => array_column($notes, 'id'),
            'project_task_status_id' => $task->project_task_status_id,
            'status' => $task->status === null ? null : [
                'id' => $task->status->id,
                'system_key' => $task->status->system_key,
                'name' => $task->status->name,
                'category' => $task->status->category,
                'sort_order' => $task->status->sort_order,
            ],
            'notes' => $notes,
            'title' => $task->title,
            'content' => $task->content,
            'is_pinned' => $task->is_pinned,
            'is_completed' => $task->status?->category === ProjectTaskStatus::CATEGORY_COMPLETED,
            'completed_at' => $task->completed_at,
            'due_date' => $task->due_date?->format('Y-m-d'),
            'reminder_enabled' => $task->reminder_enabled,
            'sort_order' => $task->sort_order,
            'created_at' => $task->created_at,
            'updated_at' => $task->updated_at,
        ];
    }
}
