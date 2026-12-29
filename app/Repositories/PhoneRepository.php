<?php

namespace App\Repositories;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Pagination\LengthAwarePaginator;
///////////////////////////////////////////////
use App\Models\Phone;
use App\Models\Department;

class PhoneRepository
{
    /**
     * Make the phones table match the given rows exactly:
     * insert new, update existing, delete everything else.
     */
    public function sync(array $rows, int $territoryId): void
    {
        DB::transaction(function () use ($rows, $territoryId) {
            $territoryDepartmentIds = Department::where('territory_id', $territoryId)->pluck('id');

            foreach ($rows as $row) {
                $phone = Phone::where('file_id', $row['file_id'])
                    ->whereIn('department_id', $territoryDepartmentIds)
                    ->first();

                if ($phone) {
                    $phone->update([
                        'department_id' => $row['department_id'],
                        'person'        => $row['person'],
                        'extension'     => $row['extension'],
                        'phone'         => $row['phone'],
                    ]);
                } else {
                    Phone::create([
                        'file_id'       => $row['file_id'],
                        'department_id' => $row['department_id'],
                        'person'        => $row['person'],
                        'extension'     => $row['extension'],
                        'phone'         => $row['phone'],
                    ]);
                }
            }

            Phone::whereIn('department_id', $territoryDepartmentIds)
                ->where(function ($q) use ($rows) {
                    $q->whereNull('file_id')
                        ->orWhereNotIn('file_id', array_column($rows, 'file_id'));
                })
                ->delete();
        });
    }

    public function count(): int
    {
        return Phone::query()
            ->join('departments', 'departments.id', '=', 'phones.department_id')
            ->where('phones.is_deleted', false)
            ->where('departments.is_deleted', false)
            ->count();
    }

    public function paginate(?string $search, ?string $department, ?string $territory, array $activeVersionIds, int $perPage): LengthAwarePaginator
    {
        $isAuthenticated = Auth::check();
        $joinMethod = $isAuthenticated ? 'leftJoin' : 'join';

        $query = Department::query()
            ->{$joinMethod}('phones', function ($join) {
                $join->on('phones.department_id', '=', 'departments.id')
                    ->where('phones.is_deleted', false);
            })
            ->leftJoin('territories', 'territories.id', '=', 'departments.territory_id')
            ->whereIn('departments.version_id', $activeVersionIds)
            ->where('departments.is_deleted', false)
            ->select(
                'phones.*',
                'departments.id as department_id',
                'departments.name as group',
                'departments.territory_id as territory_id',
                'territories.name as territory_name'
            );

        if ($territory !== null && $territory !== 'all' && ctype_digit($territory)) {
            $query->where('departments.territory_id', (int) $territory);
        }

        $query
            ->orderBy('territories.sort_order')
            ->orderBy('departments.territory_id')
            ->orderByRaw('departments.name = ? DESC', [Department::getFirst()])
            ->orderBy('departments.name')
            ->orderBy('departments.id');

        if ($search) {
            $term = '%' . trim($search) . '%';

            $query->where(function ($q) use ($term) {
                $q->where('phones.person', 'like', $term)
                    ->orWhere('phones.phone', 'like', $term)
                    ->orWhere('phones.extension', 'like', $term)
                    ->orWhere('departments.name', 'like', $term);
            });
        } elseif ($department && $department !== 'Все отделы') {
            $query->where('departments.name', trim($department));
        }

        return $query->paginate($perPage)->withQueryString();
    }

    public function departmentIdOf(int $phoneId): ?int
    {
        $id = Phone::whereKey($phoneId)->value('department_id');

        return $id === null ? null : (int) $id;
    }

    public function updateEditable(
        int $id,
        ?string $cabinet,
        ?string $ip,
        bool $isMiniBoss,
        ?string $person,
        ?string $phone,
        ?string $extension,
        ?string $position,
        ?string $comment,
    ): void {
        Phone::whereKey($id)->update([
            'cabinet'    => $cabinet,
            'ip'         => $ip,
            'isMiniBoss' => $isMiniBoss,
            'person'     => $person,
            'phone'      => $phone,
            'extension'  => $extension,
            'position'   => $position,
            'comment'    => $comment,
        ]);
    }

    public function setBoss(int $bossId): void
    {
        $departmentId = $this->departmentIdOf($bossId);

        Phone::where('department_id', $departmentId)->update(['isBoss' => false]);
        Phone::whereKey($bossId)->update(['isBoss' => true]);
    }

    public function syncForVersion(array $phoneRows, int $versionId): void
    {
        foreach ($phoneRows as $row) {
            Phone::updateOrCreate(
                [
                    'version_id' => $versionId,
                    'phone'      => $row['phone'],
                    'extension'  => $row['extension'],
                ],
                [
                    'department_id' => $row['department_id'],
                    'person'        => $row['person'],
                    'file_id'       => $row['file_id'],
                ]
            );
        }
    }
}
