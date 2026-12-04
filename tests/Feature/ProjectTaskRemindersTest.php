<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\ProjectTask;
use App\Models\ProjectTaskStatus;
use App\Models\User;
use App\Services\ProjectTaskStatusCatalog;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class ProjectTaskRemindersTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        CarbonImmutable::setTestNow();
        parent::tearDown();
    }

    public function test_reminder_is_disabled_by_default_and_requires_due_date(): void
    {
        [$user, $project] = $this->projectForUser();

        $created = $this->actingAs($user)
            ->postJson("/api/projects/{$project->id}/tasks", ['title' => 'Zadanie'])
            ->assertCreated()
            ->assertJsonPath('reminder_enabled', false);

        $this->assertTrue(Schema::hasColumn('project_tasks', 'reminder_enabled'));
        $this->actingAs($user)
            ->patchJson('/api/project-tasks/'.$created->json('id'), ['reminder_enabled' => true])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('reminder_enabled');
    }

    public function test_clearing_due_date_automatically_disables_reminder(): void
    {
        [$user, $project] = $this->projectForUser();
        $task = $this->taskFor($project, [
            'due_date' => '2026-12-06',
        ]);

        $this->actingAs($user)
            ->patchJson("/api/project-tasks/{$task->id}", ['reminder_enabled' => true])
            ->assertOk()
            ->assertJsonPath('reminder_enabled', true);

        $this->actingAs($user)
            ->patchJson("/api/project-tasks/{$task->id}", ['due_date' => null])
            ->assertOk()
            ->assertJsonPath('due_date', null)
            ->assertJsonPath('reminder_enabled', false);

        $this->assertFalse($task->fresh()->reminder_enabled);
    }

    public function test_endpoint_returns_overdue_today_and_next_seven_days_in_due_date_order(): void
    {
        CarbonImmutable::setTestNow('2026-12-03 12:00:00');
        [$user, $project] = $this->projectForUser();
        $overdue = $this->taskFor($project, [
            'title' => 'Po terminie',
            'due_date' => '2026-11-29',
            'reminder_enabled' => true,
        ]);
        $today = $this->taskFor($project, [
            'title' => 'Dzisiaj',
            'due_date' => '2026-12-03',
            'reminder_enabled' => true,
        ]);
        $boundary = $this->taskFor($project, [
            'title' => 'Granica',
            'due_date' => '2026-12-10',
            'reminder_enabled' => true,
        ]);

        $this->actingAs($user)
            ->getJson("/api/projects/{$project->id}/task-reminders")
            ->assertOk()
            ->assertJsonCount(3)
            ->assertJsonPath('0.id', $overdue->id)
            ->assertJsonPath('1.id', $today->id)
            ->assertJsonPath('2.id', $boundary->id)
            ->assertJsonStructure(['*' => ['id', 'title', 'due_date', 'reminder_enabled', 'notes']]);
    }

    public function test_endpoint_omits_disabled_completed_and_more_distant_tasks(): void
    {
        CarbonImmutable::setTestNow('2026-12-03 12:00:00');
        [$user, $project] = $this->projectForUser();
        $this->taskFor($project, ['due_date' => '2026-12-04', 'reminder_enabled' => false]);
        $completed = $this->taskFor($project, [
            'due_date' => '2026-12-04',
            'reminder_enabled' => true,
            'completed_at' => now(),
        ]);
        $this->taskFor($project, ['due_date' => '2026-12-11', 'reminder_enabled' => true]);
        $visible = $this->taskFor($project, ['due_date' => '2026-12-10', 'reminder_enabled' => true]);

        $this->actingAs($user)
            ->getJson("/api/projects/{$project->id}/task-reminders")
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.id', $visible->id);

        $this->actingAs($user)
            ->patchJson("/api/project-tasks/{$completed->id}/completion", ['is_completed' => false])
            ->assertOk()
            ->assertJsonPath('reminder_enabled', true);

        $this->actingAs($user)
            ->getJson("/api/projects/{$project->id}/task-reminders")
            ->assertOk()
            ->assertJsonCount(2)
            ->assertJsonPath('0.id', $completed->id)
            ->assertJsonPath('1.id', $visible->id);
    }

    public function test_foreign_project_reminders_are_hidden_as_not_found(): void
    {
        [, $foreignProject] = $this->projectForUser();
        $otherUser = User::factory()->create();

        $this->actingAs($otherUser)
            ->getJson("/api/projects/{$foreignProject->id}/task-reminders")
            ->assertNotFound();
    }

    /** @return array{User, Project} */
    private function projectForUser(): array
    {
        $user = User::factory()->create();
        $project = Project::create([
            'user_id' => $user->id,
            'name' => 'Projekt przypomnień '.uniqid(),
        ]);
        app(ProjectTaskStatusCatalog::class)->ensureDefaults($project);

        return [$user, $project];
    }

    private function taskFor(Project $project, array $overrides = []): ProjectTask
    {
        $statusKey = array_key_exists('completed_at', $overrides) && $overrides['completed_at'] !== null
            ? ProjectTaskStatus::KEY_COMPLETED
            : ProjectTaskStatus::KEY_NOT_STARTED;

        return $project->tasks()->create([
            'project_task_status_id' => app(ProjectTaskStatusCatalog::class)->default($project, $statusKey)->id,
            'title' => 'Zadanie '.uniqid(),
            'sort_order' => 0,
            ...$overrides,
        ]);
    }
}
