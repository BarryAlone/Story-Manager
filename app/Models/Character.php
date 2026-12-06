<?php

namespace App\Models;

use App\Models\Concerns\CleansProjectContextLinks;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Character extends Model
{
    use CleansProjectContextLinks;

    protected $fillable = [
        'project_id',
        'name',
        'group_name',
        'description',
        'character_image',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function attributeValues(): HasMany
    {
        return $this->hasMany(AttributeValue::class);
    }

    public function sectionContents(): HasMany
    {
        return $this->hasMany(CharacterSectionContent::class);
    }

    public function galleryImages(): HasMany
    {
        return $this->hasMany(CharacterGalleryImage::class)
            ->orderBy('sort_order')
            ->orderBy('id');
    }

    public function chapter(): BelongsToMany
    {
        return $this->belongsToMany(Chapter::class);
    }

    // Relacja polimorficzna pozwalająca przypisać wiele obrazów.
    public function images()
    {
        return $this->morphMany(Image::class, 'imageable');
    }

    protected function projectContextTargetType(): ?string
    {
        return ProjectContextLink::TARGET_CHARACTER;
    }
}
