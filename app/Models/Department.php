<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Model;

class Department extends Model
{
    protected $table = 'departments';

    private const FIRST = 'руководство';

    public static function getFirst(): string
    {
        return self::FIRST;
    }

    protected $fillable = [
        'name',
        'file_id',
        'territory_id',
        'version_id'
    ];

    public function phones(): HasMany
    {
        return $this->hasMany(Phone::class);
    }

    public function version(): BelongsTo
    {
        return $this->belongsTo(Version::class);
    }

    public function territory(): BelongsTo
    {
        return $this->belongsTo(Territory::class);
    }
}
