<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

abstract class BaseModel extends Model
{
    /**
     * Final so `new static` in the helpers below is safe in every subclass.
     *
     * @param  array<string, mixed>  $attributes
     */
    final public function __construct(array $attributes = [])
    {
        parent::__construct($attributes);
    }

    final public static function qName(string $column): string
    {
        return (new static)->qualifyColumn($column);
    }

    final public static function tName(): string
    {
        return (new static)->getTable();
    }

    final public static function morphClass(): string
    {
        return (new static)->getMorphClass();
    }

    public static function modelCacheKey(?string $suffix = null): string
    {
        return str(static::class)->replace(['/', '\\'], '.')
            ->append($suffix ? '.'.$suffix : '')
            ->lower()->toString();
    }

    /**
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    #[Scope]
    protected function filterWhere(Builder $query, string $column, ?string $search): Builder
    {
        if ($search === null || $search === '') {
            return $query;
        }

        return $query->where($column, $search);
    }

    /**
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    #[Scope]
    protected function filterDate(Builder $query, string $column, ?string $date): Builder
    {
        if ($date === null || $date === '') {
            return $query;
        }

        return $query->whereDate($column, $date);
    }

    /**
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    #[Scope]
    protected function filterContain(Builder $query, string $column, ?string $search): Builder
    {
        if ($search === null || $search === '') {
            return $query;
        }

        return $query->whereLike($column, sprintf('%%%s%%', $search));
    }

    /**
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    #[Scope]
    protected function filterStartWith(Builder $query, string $column, ?string $search): Builder
    {
        if ($search === null || $search === '') {
            return $query;
        }

        return $query->whereLike($column, $search.'%');
    }

    /**
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    #[Scope]
    protected function filterEndWith(Builder $query, string $column, ?string $search): Builder
    {
        if ($search === null || $search === '') {
            return $query;
        }

        return $query->whereLike($column, '%'.$search);
    }
}
