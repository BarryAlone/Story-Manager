<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectNote;
use App\Models\ProjectTask;
use App\Models\ProjectTaskStatus;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class ProjectTaskReminderController extends Controller
{
    public function index(Project $project): JsonResponse
    {
        Gate::authorize('view', $project);
        $lastVisibleDate = CarbonImmutable::today()->addDays(7)->toDateString();

        $reminders = $project->tasks()
            ->where('reminder_enabled', true)
            ->whereNotNull('due_date')
            ->whereDate('due_date', '<=', $lastVisibleDate)
            ->whereHas('status', fn ($query) => $query
                ->where('category', '!=', ProjectTaskStatus::CATEGORY_COMPLETED))
            ->with('notes:id,title')
            ->orderBy('due_date')
            ->orderBy('id')
            ->get()
            ->map(fn (ProjectTask $task): array => [
                'id' => $task->id,
                'title' => $task->title,
                'due_date' => $task->due_date?->format('Y-m-d'),
                'reminder_enabled' => $task->reminder_enabled,
                'notes' => $task->notes
                    ->sortBy('id')
                    ->values()
                    ->map(fn (ProjectNote $note): array => [
                        'id' => $note->id,
                        'title' => $note->title,
                    ])
                    ->all(),
            ]);

        return response()->json($reminders);
    }
}
