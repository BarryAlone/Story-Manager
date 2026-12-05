<?php

namespace Database\Seeders;

use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Seeder;

class ProjectSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $user = User::query()->where('email', 'test@example.com')->firstOrFail();

        Project::query()->updateOrCreate(
            ['user_id' => $user->id, 'name' => 'Hobbit'],
            [
                'description' => 'Przygoda Hobbita z Shire',
                'description_long' => 'Hobbit niechetnie idzie na przygode, napotyka problemy i przyjaciół. Na koniec wraca zwycięzko do domu.',
                'project_image' => null,
            ],
        );

        Project::query()->updateOrCreate(
            ['user_id' => $user->id, 'name' => 'Drugi pierwszy projekt'],
            [
                'description' => 'Przykladowy projekt z wlasnego seedera',
                'description_long' => 'To jest pełny, długi opis projektu, który będzie się wyświetlał po wejściu w szczegóły.',
                'project_image' => null,
            ],
        );
    }
}
