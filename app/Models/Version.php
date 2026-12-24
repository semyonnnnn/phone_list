<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Version extends Model
{
    public const MAX_FILE_VERSIONS_PER_TERRITORY = 2;
    public const MAX_MANUAL_VERSIONS_PER_FILE = 2;

    protected $fillable = [
        'territory_id',
        'version_number',
        'is_manual',
        'parent_version_id',
        'file_name',
        'comment',
        'records_count',
        'departments_count',
        'is_active',
        'last_update',
    ];

    protected $casts = [
        'is_manual'   => 'boolean',
        'is_active'   => 'boolean',
        'last_update' => 'datetime',
        'created_at'  => 'datetime',
    ];

    // The original File version this Manual version was forked from
    public function parentVersion(): BelongsTo
    {
        return $this->belongsTo(Version::class, 'parent_version_id');
    }

    // The single Manual version branched off this File version
    public function manualVersion(): HasOne
    {
        return $this->hasOne(Version::class, 'parent_version_id');
    }

    public function departments(): HasMany
    {
        return $this->hasMany(Department::class);
    }

    public function phones(): HasManyThrough
    {
        return $this->hasManyThrough(Phone::class, Department::class);
    }

    public function manualCopies(): HasMany
    {
        return $this->hasMany(self::class, 'parent_version_id')
            ->where('is_manual', true)
            ->orderBy('version_number');
    }

    public function territory(): BelongsTo
    {
        return $this->belongsTo(Territory::class);
    }
}
