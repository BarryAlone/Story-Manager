<?php

use App\Http\Controllers\AttributeDefinitionController;
use App\Http\Controllers\Auth\PasswordController;
use App\Http\Controllers\ChapterController;
use App\Http\Controllers\ChapterStructureController;
use App\Http\Controllers\CharacterController;
use App\Http\Controllers\CharacterGalleryImageController;
use App\Http\Controllers\CharacterRelationshipController;
use App\Http\Controllers\CharacterSectionContentController;
use App\Http\Controllers\CharacterSectionDefinitionController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProjectContextLinkController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ProjectInspirationController;
use App\Http\Controllers\ProjectNoteController;
use App\Http\Controllers\ProjectTaskController;
use App\Http\Controllers\ProjectTaskReminderController;
use App\Http\Controllers\ProjectTaskStatusController;
use App\Http\Controllers\WorldElementCategoryController;
use App\Http\Controllers\WorldElementController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->group(function () {
    // Project
    Route::get('/projects', [ProjectController::class, 'index']);
    Route::post('/projects', [ProjectController::class, 'store']);
    Route::get('/projects/{id}', [ProjectController::class, 'show']);
    Route::get('/projects/{project}/characters', [CharacterController::class, 'index']);
    Route::put('/projects/{id}', [ProjectController::class, 'update']);
    Route::delete('/projects/{id}', [ProjectController::class, 'destroy']);
    Route::get('/projects/{project}/context-link-targets', [ProjectContextLinkController::class, 'targets']);
    Route::get('/projects/{project}/context-link-backlinks', [ProjectContextLinkController::class, 'backlinks']);

    // WorldElementCategory
    Route::get('/projects/{project}/world-element-categories', [WorldElementCategoryController::class, 'index']);
    Route::post('/projects/{project}/world-element-categories', [WorldElementCategoryController::class, 'store']);
    Route::patch('/world-element-categories/{category}', [WorldElementCategoryController::class, 'update']);
    Route::delete('/world-element-categories/{category}', [WorldElementCategoryController::class, 'destroy']);

    // WorldElement
    Route::get('/world-element-categories/{category}/world-elements', [WorldElementController::class, 'index']);
    Route::post('/world-element-categories/{category}/world-elements', [WorldElementController::class, 'store']);
    Route::get('/world-elements/{element}', [WorldElementController::class, 'show']);
    Route::patch('/world-elements/{element}', [WorldElementController::class, 'update']);
    Route::delete('/world-elements/{element}', [WorldElementController::class, 'destroy']);

    // Shared attribute definitions
    Route::get('/projects/{project}/character-attribute-definitions', [AttributeDefinitionController::class, 'indexCharacters']);
    Route::post('/projects/{project}/character-attribute-definitions', [AttributeDefinitionController::class, 'storeCharacter']);
    Route::get('/world-element-categories/{category}/attribute-definitions', [AttributeDefinitionController::class, 'indexWorldElements']);
    Route::post('/world-element-categories/{category}/attribute-definitions', [AttributeDefinitionController::class, 'storeWorldElement']);
    Route::patch('/attribute-definitions/{definition}', [AttributeDefinitionController::class, 'update']);
    Route::delete('/attribute-definitions/{definition}', [AttributeDefinitionController::class, 'destroy']);

    // ProjectInspiration
    Route::get('/projects/{project}/inspirations', [ProjectInspirationController::class, 'index']);
    Route::post('/projects/{project}/inspirations', [ProjectInspirationController::class, 'store']);
    Route::get('/project-inspirations/{projectInspiration}', [ProjectInspirationController::class, 'show']);
    Route::patch('/project-inspirations/{projectInspiration}', [ProjectInspirationController::class, 'update']);
    Route::delete('/project-inspirations/{projectInspiration}', [ProjectInspirationController::class, 'destroy']);

    // Project notes
    Route::get('/projects/{project}/notes', [ProjectNoteController::class, 'index']);
    Route::post('/projects/{project}/notes', [ProjectNoteController::class, 'store']);
    Route::get('/project-notes/{projectNote}', [ProjectNoteController::class, 'show']);
    Route::patch('/project-notes/{projectNote}', [ProjectNoteController::class, 'update']);
    Route::delete('/project-notes/{projectNote}', [ProjectNoteController::class, 'destroy']);
    Route::get('/project-notes/{projectNote}/context-links', [ProjectContextLinkController::class, 'noteLinks']);
    Route::put('/project-notes/{projectNote}/context-links', [ProjectContextLinkController::class, 'syncNoteLinks']);

    // Project tasks
    Route::get('/projects/{project}/task-statuses', [ProjectTaskStatusController::class, 'index']);
    Route::get('/projects/{project}/task-reminders', [ProjectTaskReminderController::class, 'index']);
    Route::get('/projects/{project}/tasks', [ProjectTaskController::class, 'index']);
    Route::post('/projects/{project}/tasks', [ProjectTaskController::class, 'store']);
    Route::patch('/projects/{project}/tasks/order', [ProjectTaskController::class, 'reorder']);
    Route::get('/project-tasks/{projectTask}', [ProjectTaskController::class, 'show']);
    Route::patch('/project-tasks/{projectTask}', [ProjectTaskController::class, 'update']);
    Route::patch('/project-tasks/{projectTask}/completion', [ProjectTaskController::class, 'setCompletion']);
    Route::delete('/project-tasks/{projectTask}', [ProjectTaskController::class, 'destroy']);
    Route::get('/project-tasks/{projectTask}/context-links', [ProjectContextLinkController::class, 'taskLinks']);
    Route::put('/project-tasks/{projectTask}/context-links', [ProjectContextLinkController::class, 'syncTaskLinks']);

    // Chapter
    Route::get('/chapters', [ChapterController::class, 'index']);
    Route::post('/chapters', [ChapterController::class, 'store']);
    Route::get('/chapters/{project}/chapters', [ChapterController::class, 'index']);
    Route::put('/chapters/{id}', [ChapterController::class, 'update']);
    Route::get('/chapters/{id}', [ChapterController::class, 'show']);
    Route::delete('/chapters/{id}', [ChapterController::class, 'destroy']);
    Route::post('/chapters/{chapter}/swap', [ChapterController::class, 'swap']);
    Route::patch('/projects/{project}/chapter-structure', [ChapterStructureController::class, 'update']);

    // Character
    Route::get('/characters', [CharacterController::class, 'index']);
    Route::post('/characters', [CharacterController::class, 'store']);
    Route::delete('/characters/{id}', [CharacterController::class, 'destroy']);
    Route::put('/characters/{id}', [CharacterController::class, 'update']);
    Route::get('/projects/{project}/characters/{id}', [CharacterController::class, 'showInProject']);
    Route::get('/characters/{id}', [CharacterController::class, 'show']);

    // Character gallery
    Route::get('/characters/{character}/gallery-images', [CharacterGalleryImageController::class, 'index']);
    Route::post('/characters/{character}/gallery-images', [CharacterGalleryImageController::class, 'store']);
    Route::patch('/characters/{character}/gallery-images/order', [CharacterGalleryImageController::class, 'reorder']);
    Route::patch('/character-gallery-images/{galleryImage}', [CharacterGalleryImageController::class, 'update']);
    Route::delete('/character-gallery-images/{galleryImage}', [CharacterGalleryImageController::class, 'destroy']);

    // Character sections
    Route::get('/projects/{project}/character-section-definitions', [CharacterSectionDefinitionController::class, 'index']);
    Route::post('/projects/{project}/character-section-definitions', [CharacterSectionDefinitionController::class, 'store']);
    Route::patch('/projects/{project}/character-section-definitions/order', [CharacterSectionDefinitionController::class, 'reorder']);
    Route::get('/projects/{project}/character-section-layout', [CharacterSectionDefinitionController::class, 'layout']);
    Route::patch('/projects/{project}/character-section-layout', [CharacterSectionDefinitionController::class, 'reorderLayout']);
    Route::patch('/character-section-definitions/{definition}', [CharacterSectionDefinitionController::class, 'update']);
    Route::delete('/character-section-definitions/{definition}', [CharacterSectionDefinitionController::class, 'destroy']);
    Route::get('/characters/{character}/section-contents', [CharacterSectionContentController::class, 'index']);
    Route::put('/characters/{character}/section-contents/{definition}', [CharacterSectionContentController::class, 'upsert']);
    Route::delete('/characters/{character}/section-contents/{definition}', [CharacterSectionContentController::class, 'destroy']);

    // CharacterRelationship
    Route::get('/projects/{project}/character-relationships', [CharacterRelationshipController::class, 'index']);
    Route::post('/character-relationships', [CharacterRelationshipController::class, 'store']);
    Route::patch('/character-relationships/{relationship}', [CharacterRelationshipController::class, 'update']);
    Route::delete('/character-relationships/{id}', [CharacterRelationshipController::class, 'destroy']);

    // User
    Route::get('/user', function (Request $request) {
        return response()->json(
            $request->user()->only(['id', 'name', 'email'])
        );
    });
    Route::patch('/profile', [ProfileController::class, 'update']);
    Route::delete('/profile', [ProfileController::class, 'destroy']);
    Route::put('/password', [PasswordController::class, 'update']);
});
