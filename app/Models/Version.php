<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

class Version extends Model
{
    protected $fillable = [
        'territory',
        'version_number',
        'file_name',
        'comment',
        'records_count',
        'departments_count',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function departments(): HasMany
    {
        return $this->hasMany(Department::class);
    }

    public function phones(): HasManyThrough
    {
        return $this->hasManyThrough(Phone::class, Department::class);
    }
}
