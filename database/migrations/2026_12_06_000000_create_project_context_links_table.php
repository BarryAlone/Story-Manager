<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_context_links', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->string('source_type', 32);
            $table->unsignedBigInteger('source_id');
            $table->string('target_type', 32);
            $table->unsignedBigInteger('target_id');
            $table->timestamps();

            $table->unique(
                ['source_type', 'source_id', 'target_type', 'target_id'],
                'project_context_links_unique'
            );
            $table->index(
                ['project_id', 'source_type', 'source_id'],
                'project_context_links_source_index'
            );
            $table->index(
                ['project_id', 'target_type', 'target_id'],
                'project_context_links_target_index'
            );
            $table->index(['project_id', 'id'], 'project_context_links_project_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_context_links');
    }
};
