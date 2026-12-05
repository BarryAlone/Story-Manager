<?php

namespace Database\Seeders;

use App\Models\Character;
use App\Models\Project;
use Illuminate\Database\Seeder;

class CharacterSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $project = Project::query()->where('name', 'Hobbit')->firstOrFail();

        foreach ([
            'Bilbo Baggins' => 'Hobbit z Shire',
            'Thorin Dębowa Tarcza' => 'Książe Ereboru',
            'Gandalf Szary' => 'Potężny mag',
        ] as $name => $description) {
            Character::query()->updateOrCreate(
                ['project_id' => $project->id, 'name' => $name],
                [
                    'group_name' => 'Drużyna pierścienia',
                    'description' => $description,
                    'character_image' => null,
                ],
            );
        }
    }
}
