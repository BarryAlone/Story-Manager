<?php

namespace App\Models\Concerns;

use App\Models\ProjectContextLink;
use Illuminate\Database\Eloquent\Model;

trait CleansProjectContextLinks
{
    public static function bootCleansProjectContextLinks(): void
    {
        static::deleting(function (Model $model): void {
            $sourceType = $model->projectContextSourceType();
            $targetType = $model->projectContextTargetType();

            if ($sourceType === null && $targetType === null) {
                return;
            }

            ProjectContextLink::query()
                ->where(function ($query) use ($model, $sourceType, $targetType): void {
                    if ($sourceType !== null) {
                        $query->where(function ($sourceQuery) use ($model, $sourceType): void {
                            $sourceQuery
                                ->where('source_type', $sourceType)
                                ->where('source_id', $model->getKey());
                        });
                    }

                    if ($targetType !== null) {
                        $method = $sourceType === null ? 'where' : 'orWhere';
                        $query->{$method}(function ($targetQuery) use ($model, $targetType): void {
                            $targetQuery
                                ->where('target_type', $targetType)
                                ->where('target_id', $model->getKey());
                        });
                    }
                })
                ->delete();
        });
    }

    protected function projectContextSourceType(): ?string
    {
        return null;
    }

    protected function projectContextTargetType(): ?string
    {
        return null;
    }
}
