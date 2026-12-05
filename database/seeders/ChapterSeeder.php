<?php

namespace Database\Seeders;

use App\Models\Chapter;
use App\Models\Project;
use Illuminate\Database\Seeder;

class ChapterSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $project = Project::query()->where('name', 'Hobbit')->firstOrFail();

        foreach ([
            1 => ['name' => 'Rozdział I', 'description' => 'Testowy rozdział nr 1'],
            2 => ['name' => 'Rozdział II', 'description' => 'Testowy rozdział nr 2'],
        ] as $number => $values) {
            Chapter::query()->updateOrCreate(
                ['project_id' => $project->id, 'chapter_number' => $number],
                [
                    ...$values,
                    'description_long' => 'To jest pełny, długi opis rozdziału, który będzie się wyświetlał po wejściu w szczegóły.',
                    'chapter_image' => null,
                    'timeline_point_start' => null,
                    'timeline_point_end' => null,
                    'display_label' => null,
                ],
            );
        }
    }
}
