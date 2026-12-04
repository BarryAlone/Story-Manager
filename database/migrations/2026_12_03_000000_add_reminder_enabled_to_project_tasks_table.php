<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('project_tasks', function (Blueprint $table): void {
            $table->boolean('reminder_enabled')->default(false)->after('due_date');
            $table->index(
                ['project_id', 'reminder_enabled', 'due_date'],
                'project_tasks_reminder_due_index',
            );
        });
    }

    public function down(): void
    {
        Schema::table('project_tasks', function (Blueprint $table): void {
            $table->dropIndex('project_tasks_reminder_due_index');
            $table->dropColumn('reminder_enabled');
        });
    }
};
