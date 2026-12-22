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

        $activeVersion = Version::where('territory', $data['territory'])
            ->where('is_active', true)
            ->firstOrFail();

        DB::transaction(function () use ($data, $activeVersion) {
            Department::create([
                'version_id' => $activeVersion->id,
                'name'       => trim($data['name']),
                'territory'  => $data['territory'],
            ]);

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
            $department->delete();

            Version::where('id', $versionId)->update([
                'last_update' => now(),
            ]);
        });

        return back()->with('success', 'Отдел удалён');
    }
}
