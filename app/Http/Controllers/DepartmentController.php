<?php

namespace App\Http\Controllers;

use App\Http\Requests\DepartmentStoreRequest;
use App\Models\Department;
use App\Models\Version;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class DepartmentController extends Controller
{
    public function store(DepartmentStoreRequest $request): RedirectResponse
    {
        $data = $request->validated();

        $activeVersion = Version::where('territory_id', $data['territory_id'])
            ->where('is_active', true)
            ->firstOrFail();

        if (! $activeVersion->is_manual) {
            return back()->withErrors([
                'territory_id' => 'Нельзя добавить отдел в файловую версию (только чтение). Создайте ручную копию.',
            ]);
        }

        $name = trim($data['name']);

        $existingTrashed = Department::where('version_id', $activeVersion->id)
            ->where('territory_id', $data['territory_id'])
            ->where('name', $name)
            ->where('is_deleted', true)
            ->exists();

        if ($existingTrashed) {
            return back()->withErrors([
                'name' => 'Отдел с таким названием находится в корзине. Восстановите его или удалите окончательно.',
            ]);
        }

        DB::transaction(function () use ($name, $data, $activeVersion) {
            Department::create([
                'version_id'   => $activeVersion->id,
                'name'         => $name,
                'territory_id' => $data['territory_id'],
            ]);

            $activeVersion->increment('departments_count');
            $activeVersion->update([
                'last_update' => now(),
            ]);
        });

        return back()->with('success', 'Отдел успешно создан.');
    }

    public function destroy(int $id): RedirectResponse
    {
        $department = Department::findOrFail($id);
        $versionId = $department->version_id;

        DB::transaction(function () use ($department, $versionId) {
            $department->update([
                'is_deleted' => true,
            ]);

            $department->phones()->update([
                'is_deleted' => true,
            ]);

            Version::where('id', $versionId)->update([
                'last_update' => now(),
            ]);
        });

        return back()->with('success', "Отдел «{$department->name}» перемещён в корзину.");
    }
}
