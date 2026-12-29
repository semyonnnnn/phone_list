<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Phone extends Model
{
    protected $table = 'phones';

    protected $fillable = [
        'person',
        'extension',
        'position',
        'comment',
        'phone',
        'file_id',
        'cabinet',
        'ip',
        'isBoss',
        'isMiniBoss',
        'department_id',
        'version_id',
        'is_deleted',
    ];

    protected function casts(): array
    {
        return [
            'isBoss' => 'boolean',
            'isMiniBoss' => 'boolean',
            'is_deleted' => 'boolean',
        ];
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function version(): BelongsTo
    {
        return $this->belongsTo(Version::class);
    }
}
