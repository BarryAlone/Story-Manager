<?php

namespace Database\Seeders;

use App\Models\Chapter;
use App\Models\Event;
use App\Models\Project;
use Illuminate\Database\Seeder;

class EventSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $project = Project::query()->where('name', 'Hobbit')->firstOrFail();
        $chapter = Chapter::query()
            ->where('project_id', $project->id)
            ->where('chapter_number', 1)
            ->firstOrFail();

        foreach ([
            'Kolacja' => 'Niespodziewani goście odwiedzają Bilbo Bagginsa',
            'Przygoda' => 'Bilbo Baggins po przebudzeniu się po kolacji, decyduje się pobiedz za resztą kompanii na wyprawę',
        ] as $name => $description) {
            Event::query()->updateOrCreate(
                ['project_id' => $project->id, 'chapter_id' => $chapter->id, 'name' => $name],
                [
                    'description' => $description,
                    'description_long' => 'Dlugi szczegółowy opis tego wydarzenia którego nie chciało mi się pisać więc jest taki po prostu sklejony tekst z mojego myślo-toku',
                    'event_image' => null,
                    'timeline_point_start' => null,
                    'timeline_point_end' => null,
                    'display_label' => null,
                ],
            );
        }
    }
}
