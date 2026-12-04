<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_note_task', function (Blueprint $table): void {
            $table->foreignId('project_note_id')->constrained('project_notes')->cascadeOnDelete();
            $table->foreignId('project_task_id')->constrained('project_tasks')->cascadeOnDelete();
            $table->timestamps();

            $table->primary(['project_note_id', 'project_task_id']);
            $table->index(['project_task_id', 'project_note_id']);
        });

        $now = now();
        DB::table('project_tasks')
            ->whereNotNull('project_note_id')
            ->orderBy('id')
            ->each(function (object $task) use ($now): void {
                DB::table('project_note_task')->insert([
                    'project_note_id' => $task->project_note_id,
                    'project_task_id' => $task->id,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            });

        Schema::table('project_tasks', function (Blueprint $table): void {
            $table->dropIndex(['project_id', 'project_note_id']);
            $table->dropConstrainedForeignId('project_note_id');
        });
    }

    public function down(): void
    {
        Schema::table('project_tasks', function (Blueprint $table): void {
            $table->foreignId('project_note_id')
                ->nullable()
                ->after('project_id')
                ->constrained('project_notes')
                ->nullOnDelete();
            $table->index(['project_id', 'project_note_id']);
        });

        DB::table('project_note_task')
            ->orderBy('project_task_id')
            ->orderBy('project_note_id')
            ->get()
            ->groupBy('project_task_id')
            ->each(function ($links, int $taskId): void {
                DB::table('project_tasks')->where('id', $taskId)->update([
                    'project_note_id' => $links->first()->project_note_id,
                ]);
            });

        Schema::dropIfExists('project_note_task');
    }
};
