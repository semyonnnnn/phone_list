<?php

namespace App\Repositories;

use Illuminate\Support\Facades\DB;
/////////////////////////////////
use App\Models\Department;
use App\Models\Territory;

class DepartmentRepository
{
    /**
     * Make sure a department exists for every name, and return [name => id].
     * The service needs the ids to link each phone row to its department.
     */
    public function resolveFileNames(array $fileNames): array
    {
        $ids = [];

        foreach ($fileNames as $fileName) {
            $department = Department::where('file_name', $fileName)->first()
                ?? Department::where('name', $fileName)->first();

            if ($department) {
                $department->update(['file_name' => $fileName]);
            } else {
                $department = Department::create(['name' => $fileName, 'file_name' => $fileName]);
            }

            $ids[$fileName] = $department->id;
        }

        return $ids;
    }

    public function namesOrdered(): array
    {
        return Department::query()
            ->where('departments.is_deleted', false)
            ->whereRelation('version', 'is_active', true)
            ->orderBy(
                Territory::select('sort_order')
                    ->whereColumn('territories.id', 'departments.territory_id')
                    ->limit(1)
            )
            ->orderBy('territory_id')
            ->orderByRaw('name = ? DESC', [Department::getFirst()])
            ->orderBy('name')
            ->orderBy('id')
            ->with('territory:id,name,code_name,sort_order')
            ->get(['id', 'name', 'territory_id'])
            ->toArray();
    }

    public function syncByName(array $names, int $territoryId, int $versionId): array
    {
        $ids = [];

        foreach ($names as $name) {
            $department = Department::where('version_id', $versionId)
                ->where('name', $name)
                ->where('territory_id', $territoryId)
                ->first();

            if (! $department) {
                $department = new Department();
                $department->version_id = $versionId;
                $department->name = $name;
                $department->territory_id = $territoryId;
                $department->save();
            }

            $ids[$name] = $department->id;
        }

        return $ids;
    }

    public function uniqueBindExists(array $group, ?int $departmentId, array $activeVersionIds): bool
    {
        return Department::where('name', $group['name'])
            ->where('territory_id', $group['territory_id'])
            ->whereIn('version_id', $activeVersionIds)
            ->whereKeyNot($departmentId)
            ->exists();
    }

    public function change(int $departmentId, array $group): void
    {
        Department::whereKey($departmentId)->update([
            'name' => $group['name'],
            'territory_id' => $group['territory_id'],
        ]);
    }

    public function deleteOrphaned(int $territoryId): void
    {
        Department::where('territory_id', $territoryId)
            ->whereNotExists(function ($query) {
                $query->select(DB::raw(1))
                    ->from('phones')
                    ->whereColumn('phones.department_id', 'departments.id');
            })
            ->delete();
    }
}
