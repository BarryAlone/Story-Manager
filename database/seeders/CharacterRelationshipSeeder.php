<?php

namespace Database\Seeders;

use App\Models\Character;
use App\Models\CharacterRelationship;
use App\Models\Project;
use Illuminate\Database\Seeder;

class CharacterRelationshipSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $project = Project::query()->where('name', 'Hobbit')->firstOrFail();
        $characters = Character::query()
            ->where('project_id', $project->id)
            ->whereIn('name', ['Bilbo Baggins', 'Thorin Dębowa Tarcza', 'Gandalf Szary'])
            ->get()
            ->keyBy('name');

        foreach ([
            ['Thorin Dębowa Tarcza', 'przyjaciel'],
            ['Gandalf Szary', 'mentor'],
        ] as [$targetName, $relationName]) {
            CharacterRelationship::query()->updateOrCreate(
                [
                    'character_1_id' => $characters->get('Bilbo Baggins')->id,
                    'character_2_id' => $characters->get($targetName)->id,
                ],
                ['relation_name' => $relationName],
            );
        }
    }
}
