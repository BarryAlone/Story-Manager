<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $defaults = [
            ['system_key' => 'not_started', 'name' => 'Nierozpoczęte', 'category' => 'to_do', 'sort_order' => 0],
            ['system_key' => 'next', 'name' => 'Następne', 'category' => 'to_do', 'sort_order' => 1],
            ['system_key' => 'in_progress', 'name' => 'W trakcie', 'category' => 'in_progress', 'sort_order' => 2],
            ['system_key' => 'completed', 'name' => 'Wykonane', 'category' => 'completed', 'sort_order' => 3],
        ];

        Schema::create('project_task_statuses', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->string('system_key', 50)->nullable();
            $table->string('name', 80);
            $table->string('category', 32);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();

            $table->unique(['project_id', 'system_key']);
            $table->index(['project_id', 'sort_order']);
        });

        $now = now();
        DB::table('projects')->orderBy('id')->each(function (object $project) use ($defaults, $now): void {
            foreach ($defaults as $definition) {
                DB::table('project_task_statuses')->insert([
                    'project_id' => $project->id,
                    ...$definition,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        });

        Schema::table('project_tasks', function (Blueprint $table): void {
            $table->boolean('is_pinned')->default(false)->after('content');
            $table->foreignId('project_task_status_id')
                ->nullable()
                ->after('project_note_id')
                ->constrained('project_task_statuses')
                ->restrictOnDelete();
            $table->index(['project_id', 'project_task_status_id', 'sort_order'], 'project_tasks_status_order_index');
        });

        DB::table('project_tasks')->orderBy('id')->each(function (object $task): void {
            $statusKey = $task->completed_at === null ? 'not_started' : 'completed';
            $statusId = DB::table('project_task_statuses')
                ->where('project_id', $task->project_id)
                ->where('system_key', $statusKey)
                ->value('id');

            DB::table('project_tasks')->where('id', $task->id)->update([
                'project_task_status_id' => $statusId,
            ]);
        });
    }

    public function down(): void
    {
        Schema::table('project_tasks', function (Blueprint $table): void {
            $table->dropIndex('project_tasks_status_order_index');
            $table->dropConstrainedForeignId('project_task_status_id');
            $table->dropColumn('is_pinned');
        });

        Schema::dropIfExists('project_task_statuses');
    }
};
