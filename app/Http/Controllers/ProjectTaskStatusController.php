<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectTaskStatus;
use App\Services\ProjectTaskStatusCatalog;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class ProjectTaskStatusController extends Controller
{
    public function __construct(private readonly ProjectTaskStatusCatalog $statusCatalog) {}

    public function index(Project $project): JsonResponse
    {
        Gate::authorize('view', $project);

        return response()->json(
            $this->statusCatalog->ensureDefaults($project)
                ->map(fn (ProjectTaskStatus $status): array => [
                    'id' => $status->id,
                    'system_key' => $status->system_key,
                    'name' => $status->name,
                    'category' => $status->category,
                    'sort_order' => $status->sort_order,
                ])
                ->values(),
        );
    }
}
