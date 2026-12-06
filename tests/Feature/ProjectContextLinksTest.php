<?php

namespace Tests\Feature;

use App\Models\Chapter;
use App\Models\Character;
use App\Models\Project;
use App\Models\ProjectContextLink;
use App\Models\ProjectNote;
use App\Models\ProjectTask;
use App\Models\ProjectTaskStatus;
use App\Models\User;
use App\Models\WorldElement;
use App\Services\ProjectContextLinkService;
use App\Services\ProjectTaskStatusCatalog;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use InvalidArgumentException;
use Tests\TestCase;

class ProjectContextLinksTest extends TestCase
{
    use RefreshDatabase;

    public function test_note_can_sync_multiple_direct_character_targets_with_stable_aliases(): void
    {
        [$user, $project] = $this->projectForUser();
        $note = $this->noteFor($project, 'Kompania Thorina');
        $thorin = $this->characterFor($project, 'Thorin');
        $balin = $this->characterFor($project, 'Balin');

        $this->actingAs($user)
            ->putJson("/api/project-notes/{$note->id}/context-links", [
                'targets' => [
                    ['type' => 'character', 'id' => $thorin->id],
                    ['type' => 'character', 'id' => $balin->id],
                ],
            ])
            ->assertOk()
            ->assertExactJson([
                ['type' => 'character', 'id' => $balin->id, 'title' => 'Balin'],
                ['type' => 'character', 'id' => $thorin->id, 'title' => 'Thorin'],
            ]);

        $this->actingAs($user)
            ->getJson("/api/project-notes/{$note->id}/context-links")
            ->assertExactJson([
                ['type' => 'character', 'id' => $balin->id, 'title' => 'Balin'],
                ['type' => 'character', 'id' => $thorin->id, 'title' => 'Thorin'],
            ]);

        $this->assertTrue(Schema::hasColumns('project_context_links', [
            'id', 'project_id', 'source_type', 'source_id', 'target_type', 'target_id', 'created_at', 'updated_at',
        ]));
        $this->assertDatabaseHas('project_context_links', [
            'project_id' => $project->id,
            'source_type' => 'note',
            'source_id' => $note->id,
            'target_type' => 'character',
            'target_id' => $thorin->id,
        ]);
        $this->assertDatabaseMissing('project_context_links', [
            'source_type' => ProjectNote::class,
        ]);
    }

    public function test_task_can_target_every_supported_type_without_changing_task_state(): void
    {
        [$user, $project] = $this->projectForUser();
        $task = $this->taskFor($project, [
            'title' => 'Dodać portrety',
            'due_date' => '2026-12-10',
            'sort_order' => 7,
        ]);
        $character = $this->characterFor($project, 'Bilbo');
        $chapter = $this->chapterFor($project, 'Rozdział XII');
        $worldElement = $this->worldElementFor($project, 'Samotna Góra');
        $before = $task->only(['project_task_status_id', 'completed_at', 'due_date', 'sort_order']);

        $this->actingAs($user)
            ->putJson("/api/project-tasks/{$task->id}/context-links", [
                'targets' => [
                    ['type' => 'world_element', 'id' => $worldElement->id],
                    ['type' => 'character', 'id' => $character->id],
                    ['type' => 'chapter', 'id' => $chapter->id],
                ],
            ])
            ->assertOk()
            ->assertJsonCount(3)
            ->assertJsonPath('0.type', 'chapter')
            ->assertJsonPath('1.type', 'character')
            ->assertJsonPath('2.type', 'world_element');

        $task->refresh();
        $this->assertSame($before['project_task_status_id'], $task->project_task_status_id);
        $this->assertSame($before['completed_at'], $task->completed_at);
        $this->assertSame($before['due_date']->format('Y-m-d'), $task->due_date->format('Y-m-d'));
        $this->assertSame($before['sort_order'], $task->sort_order);
    }

    public function test_sync_replaces_set_clears_it_and_rejects_duplicates_atomically(): void
    {
        [$user, $project] = $this->projectForUser();
        $note = $this->noteFor($project);
        $first = $this->characterFor($project, 'Pierwsza');
        $second = $this->characterFor($project, 'Druga');
        $chapter = $this->chapterFor($project, 'Nowy rozdział');

        $this->syncNote($user, $note, [
            ['type' => 'character', 'id' => $first->id],
            ['type' => 'character', 'id' => $second->id],
        ])->assertOk();

        $this->syncNote($user, $note, [
            ['type' => 'character', 'id' => $second->id],
            ['type' => 'chapter', 'id' => $chapter->id],
        ])->assertOk()->assertJsonCount(2);
        $this->assertDatabaseMissing('project_context_links', [
            'source_type' => 'note',
            'source_id' => $note->id,
            'target_type' => 'character',
            'target_id' => $first->id,
        ]);

        $this->syncNote($user, $note, [
            ['type' => 'character', 'id' => $second->id],
            ['type' => 'character', 'id' => $second->id],
        ])->assertUnprocessable()->assertJsonValidationErrors('targets.1');
        $this->assertDatabaseCount('project_context_links', 2);

        $this->syncNote($user, $note, [])->assertOk()->assertExactJson([]);
        $this->assertDatabaseCount('project_context_links', 0);
    }

    public function test_invalid_or_cross_project_target_rolls_back_the_whole_sync(): void
    {
        [$user, $project] = $this->projectForUser();
        [, $otherProject] = $this->projectForUser($user);
        $note = $this->noteFor($project);
        $kept = $this->characterFor($project, 'Zachowana');
        $other = $this->characterFor($otherProject, 'Inny projekt');
        $this->syncNote($user, $note, [
            ['type' => 'character', 'id' => $kept->id],
        ])->assertOk();

        $this->syncNote($user, $note, [
            ['type' => 'chapter', 'id' => 999999],
            ['type' => 'character', 'id' => $kept->id],
        ])->assertNotFound();
        $this->syncNote($user, $note, [
            ['type' => 'character', 'id' => $other->id],
        ])->assertNotFound();

        $this->assertDatabaseCount('project_context_links', 1);
        $this->assertDatabaseHas('project_context_links', [
            'source_type' => 'note',
            'source_id' => $note->id,
            'target_type' => 'character',
            'target_id' => $kept->id,
        ]);
    }

    public function test_target_search_is_scoped_case_insensitive_limited_and_validated(): void
    {
        [$user, $project] = $this->projectForUser();
        [, $otherProject] = $this->projectForUser($user);
        $bilbo = $this->characterFor($project, 'Bilbo Baggins');
        $this->characterFor($project, 'Balin');
        $this->characterFor($otherProject, 'Bilbo z innego projektu');
        $chapter = $this->chapterFor($project, 'Bilbo wraca');
        $this->worldElementFor($project, 'Shire');

        $this->actingAs($user)
            ->getJson("/api/projects/{$project->id}/context-link-targets?search=BILBO")
            ->assertOk()
            ->assertExactJson([
                ['type' => 'chapter', 'id' => $chapter->id, 'title' => 'Bilbo wraca'],
                ['type' => 'character', 'id' => $bilbo->id, 'title' => 'Bilbo Baggins'],
            ]);

        $this->actingAs($user)
            ->getJson("/api/projects/{$project->id}/context-link-targets?types[]=character&limit=1")
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.title', 'Balin');
        $this->actingAs($user)
            ->getJson("/api/projects/{$project->id}/context-link-targets?types[]=event")
            ->assertUnprocessable()
            ->assertJsonValidationErrors('types.0');
    }

    public function test_backlinks_separate_sources_and_never_propagate_through_other_relations(): void
    {
        [$user, $project] = $this->projectForUser();
        $character = $this->characterFor($project, 'Bilbo');
        $chapter = $this->chapterFor($project, 'Rozdział XII');
        $chapter->characters()->attach($character);
        $noteForChapter = $this->noteFor($project, 'Tylko rozdział');
        $noteForCharacter = $this->noteFor($project, 'Notatka Bilba');
        $secondNoteForCharacter = $this->noteFor($project, 'Druga notatka Bilba');
        $task = $this->taskFor($project, ['title' => 'Portret Bilba', 'due_date' => '2026-12-10']);
        $secondTask = $this->taskFor($project, ['title' => 'Opis Bilba']);
        $this->syncNote($user, $noteForChapter, [
            ['type' => 'chapter', 'id' => $chapter->id],
        ])->assertOk();
        $this->syncNote($user, $noteForCharacter, [
            ['type' => 'character', 'id' => $character->id],
        ])->assertOk();
        $this->syncNote($user, $secondNoteForCharacter, [
            ['type' => 'character', 'id' => $character->id],
        ])->assertOk();
        foreach ([$task, $secondTask] as $linkedTask) {
            $this->actingAs($user)->putJson("/api/project-tasks/{$linkedTask->id}/context-links", [
                'targets' => [['type' => 'character', 'id' => $character->id]],
            ])->assertOk();
        }

        $url = "/api/projects/{$project->id}/context-link-backlinks?target_type=character&target_id={$character->id}";
        $this->actingAs($user)->getJson($url)
            ->assertOk()
            ->assertJsonCount(2, 'notes')
            ->assertJsonCount(2, 'tasks')
            ->assertJsonFragment(['id' => $noteForCharacter->id, 'title' => 'Notatka Bilba'])
            ->assertJsonFragment(['id' => $secondNoteForCharacter->id, 'title' => 'Druga notatka Bilba'])
            ->assertJsonFragment(['id' => $task->id, 'title' => 'Portret Bilba'])
            ->assertJsonFragment(['id' => $secondTask->id, 'title' => 'Opis Bilba']);
        $this->assertNotContains(
            $noteForChapter->id,
            array_column($this->getJsonAs($user, $url)['notes'], 'id'),
        );

        $this->actingAs($user)->getJson($url.'&source_type=note')
            ->assertOk()
            ->assertJsonCount(2, 'notes')
            ->assertJsonCount(0, 'tasks');
    }

    public function test_note_and_task_lists_filter_by_direct_target_and_keep_other_filters(): void
    {
        [$user, $project] = $this->projectForUser();
        $character = $this->characterFor($project, 'Bilbo');
        $other = $this->characterFor($project, 'Balin');
        $matchingNote = $this->noteFor($project, 'Pasująca');
        $this->noteFor($project, 'Niepasująca');
        $activeTask = $this->taskFor($project, ['title' => 'Aktywne']);
        $completedTask = $this->taskFor($project, ['title' => 'Wykonane', 'completed_at' => now()]);
        $otherTask = $this->taskFor($project, ['title' => 'Inny cel']);
        $this->syncNote($user, $matchingNote, [['type' => 'character', 'id' => $character->id]])->assertOk();
        foreach ([$activeTask, $completedTask] as $task) {
            $this->actingAs($user)->putJson("/api/project-tasks/{$task->id}/context-links", [
                'targets' => [['type' => 'character', 'id' => $character->id]],
            ])->assertOk();
        }
        $this->actingAs($user)->putJson("/api/project-tasks/{$otherTask->id}/context-links", [
            'targets' => [['type' => 'character', 'id' => $other->id]],
        ])->assertOk();

        $filter = "context_target_type=character&context_target_id={$character->id}";
        $this->actingAs($user)->getJson("/api/projects/{$project->id}/notes?{$filter}")
            ->assertOk()->assertJsonCount(1)->assertJsonPath('0.id', $matchingNote->id);
        $this->actingAs($user)->getJson("/api/projects/{$project->id}/tasks?status=active&{$filter}")
            ->assertOk()->assertJsonCount(1)->assertJsonPath('0.id', $activeTask->id);
        $this->actingAs($user)->getJson("/api/projects/{$project->id}/tasks?status=completed&{$filter}")
            ->assertOk()->assertJsonCount(1)->assertJsonPath('0.id', $completedTask->id);
        $this->actingAs($user)->getJson("/api/projects/{$project->id}/notes?context_target_type=character")
            ->assertUnprocessable()->assertJsonValidationErrors('context_target_id');
        $this->actingAs($user)->getJson("/api/projects/{$project->id}/tasks?context_target_id={$character->id}")
            ->assertUnprocessable()->assertJsonValidationErrors('context_target_type');
    }

    public function test_deleting_sources_targets_category_and_project_cleans_links_only(): void
    {
        [$user, $project] = $this->projectForUser();
        $note = $this->noteFor($project);
        $task = $this->taskFor($project);
        $character = $this->characterFor($project, 'Bilbo');
        $chapter = $this->chapterFor($project, 'Rozdział');
        $worldElement = $this->worldElementFor($project, 'Shire');
        $this->syncNote($user, $note, [
            ['type' => 'character', 'id' => $character->id],
            ['type' => 'chapter', 'id' => $chapter->id],
            ['type' => 'world_element', 'id' => $worldElement->id],
        ])->assertOk();
        $this->actingAs($user)->putJson("/api/project-tasks/{$task->id}/context-links", [
            'targets' => [
                ['type' => 'character', 'id' => $character->id],
                ['type' => 'chapter', 'id' => $chapter->id],
                ['type' => 'world_element', 'id' => $worldElement->id],
            ],
        ])->assertOk();

        ProjectContextLink::query()->where('source_type', 'note')->where('source_id', $note->id)->firstOrFail()->delete();
        $this->assertDatabaseHas('project_notes', ['id' => $note->id]);
        $this->assertDatabaseHas('characters', ['id' => $character->id]);

        $this->actingAs($user)->deleteJson("/api/project-notes/{$note->id}")->assertNoContent();
        $this->assertDatabaseMissing('project_context_links', ['source_type' => 'note', 'source_id' => $note->id]);
        $this->actingAs($user)->deleteJson("/api/project-tasks/{$task->id}")->assertNoContent();
        $this->assertDatabaseMissing('project_context_links', ['source_type' => 'task', 'source_id' => $task->id]);

        $secondNote = $this->noteFor($project, 'Cleanup celów');
        $this->syncNote($user, $secondNote, [
            ['type' => 'character', 'id' => $character->id],
            ['type' => 'chapter', 'id' => $chapter->id],
            ['type' => 'world_element', 'id' => $worldElement->id],
        ])->assertOk();
        $character->delete();
        $chapter->delete();
        $worldElement->worldElementCategory->delete();
        $this->assertDatabaseCount('project_context_links', 0);

        $remainingCharacter = $this->characterFor($project, 'Thorin');
        $this->syncNote($user, $secondNote, [
            ['type' => 'character', 'id' => $remainingCharacter->id],
        ])->assertOk();
        $project->delete();
        $this->assertDatabaseCount('project_context_links', 0);
    }

    public function test_invalid_types_sources_uniqueness_and_foreign_targets_are_protected(): void
    {
        [$user, $project] = $this->projectForUser();
        $note = $this->noteFor($project);
        $character = $this->characterFor($project, 'Bilbo');

        $this->syncNote($user, $note, [['type' => 'project', 'id' => $project->id]])
            ->assertUnprocessable()->assertJsonValidationErrors('targets.0.type');

        $this->expectException(InvalidArgumentException::class);
        app(ProjectContextLinkService::class)->sync($character, $project, []);
    }

    public function test_database_uniqueness_prevents_duplicate_context_links(): void
    {
        [, $project] = $this->projectForUser();
        $note = $this->noteFor($project);
        $character = $this->characterFor($project, 'Bilbo');
        $attributes = [
            'project_id' => $project->id,
            'source_type' => 'note',
            'source_id' => $note->id,
            'target_type' => 'character',
            'target_id' => $character->id,
        ];
        ProjectContextLink::query()->create($attributes);

        $this->expectException(QueryException::class);
        ProjectContextLink::query()->create($attributes);
    }

    public function test_new_routes_require_authentication_and_hide_foreign_resources(): void
    {
        [$owner, $project] = $this->projectForUser();
        $note = $this->noteFor($project);
        $task = $this->taskFor($project);
        $character = $this->characterFor($project, 'Bilbo');
        $other = User::factory()->create();
        $backlinks = "/api/projects/{$project->id}/context-link-backlinks?target_type=character&target_id={$character->id}";
        $routes = [
            ['GET', "/api/projects/{$project->id}/context-link-targets", null],
            ['GET', $backlinks, null],
            ['GET', "/api/project-notes/{$note->id}/context-links", null],
            ['PUT', "/api/project-notes/{$note->id}/context-links", ['targets' => []]],
            ['GET', "/api/project-tasks/{$task->id}/context-links", null],
            ['PUT', "/api/project-tasks/{$task->id}/context-links", ['targets' => []]],
        ];

        foreach ($routes as [$method, $url, $payload]) {
            $this->app['auth']->forgetGuards();
            $this->json($method, $url, $payload ?? [])->assertUnauthorized();
            $this->actingAs($other)->json($method, $url, $payload ?? [])->assertNotFound();
        }

        $this->assertNotSame($owner->id, $other->id);
    }

    /** @return array{User, Project} */
    private function projectForUser(?User $user = null): array
    {
        $user ??= User::factory()->create();
        $project = Project::create([
            'user_id' => $user->id,
            'name' => 'Projekt '.uniqid(),
        ]);
        app(ProjectTaskStatusCatalog::class)->ensureDefaults($project);

        return [$user, $project];
    }

    private function noteFor(Project $project, string $title = 'Notatka'): ProjectNote
    {
        return $project->projectNotes()->create(['title' => $title]);
    }

    /** @param array<string, mixed> $overrides */
    private function taskFor(Project $project, array $overrides = []): ProjectTask
    {
        $statusKey = isset($overrides['completed_at'])
            ? ProjectTaskStatus::KEY_COMPLETED
            : ProjectTaskStatus::KEY_NOT_STARTED;

        return $project->tasks()->create([
            'title' => 'Zadanie',
            'project_task_status_id' => app(ProjectTaskStatusCatalog::class)->default($project, $statusKey)->id,
            'sort_order' => 0,
            ...$overrides,
        ]);
    }

    private function characterFor(Project $project, string $name): Character
    {
        return $project->characters()->create(['name' => $name]);
    }

    private function chapterFor(Project $project, string $name): Chapter
    {
        return $project->chapters()->create(['name' => $name]);
    }

    private function worldElementFor(Project $project, string $name): WorldElement
    {
        $category = $project->worldElementCategories()->firstOrCreate(['name' => 'Miejsca']);

        return $category->worldElements()->create(['name' => $name]);
    }

    /** @param array<int, array{type: string, id: int}> $targets */
    private function syncNote(User $user, ProjectNote $note, array $targets)
    {
        return $this->actingAs($user)
            ->putJson("/api/project-notes/{$note->id}/context-links", compact('targets'));
    }

    /** @return array<string, mixed> */
    private function getJsonAs(User $user, string $url): array
    {
        return $this->actingAs($user)->getJson($url)->assertOk()->json();
    }
}
