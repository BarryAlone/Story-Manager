<?php

namespace App\Models;

use App\Models\Concerns\CleansProjectContextLinks;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WorldElement extends Model
{
    use CleansProjectContextLinks;

    protected $fillable = [
        'world_element_category_id',
        'name',
        'description',
        'image_path',
    ];

    public function worldElementCategory(): BelongsTo
    {
        return $this->belongsTo(WorldElementCategory::class);
    }

    public function attributeValues(): HasMany
    {
        return $this->hasMany(AttributeValue::class);
    }

    public static function trimName(string $name): string
    {
        return trim($name);
    }

    protected function name(): Attribute
    {
        return Attribute::make(
            set: fn (mixed $value): string => self::trimName((string) $value),
        );
    }

    protected function projectContextTargetType(): ?string
    {
        return ProjectContextLink::TARGET_WORLD_ELEMENT;
    }
}
