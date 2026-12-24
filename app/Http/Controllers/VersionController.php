<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
///////////////////////////
use App\Models\Phone;
use App\Models\Version;
use App\Models\Department;
use App\Http\Requests\UpdateVersionRequest;

class VersionController extends Controller
{
    public function index()
    {
        $userId = Auth::id();
        $isDatabaseEmpty = Phone::doesntExist();

        return Inertia::render('versions/index', [
            'auth' => [
                'user_id' => $userId,
                'is_authenticated' => $userId !== null,
            ],
            'isDatabaseEmpty' => $isDatabaseEmpty,
            'versions' => Version::all(),
        ]);
    }
    public function update(UpdateVersionRequest $r)
    {
        $comments = $r->validated()['comments'];
        $ids = array_keys($comments);
        $versions = Version::whereIn('id', $ids)->get()->keyBy('id');

        foreach ($comments as $id => $comment) {
            $versions[(int) $id]?->update([
                'comment' => $comment,
            ]);
        }

        return back()->with('success', 'Комментарии успешно обновлены!');
    }

    public function destroy(int $id)
    {
        $version = Version::findOrFail($id);
        $wasActive = (bool) $version->is_active || Version::where('parent_version_id', $version->id)
            ->where('is_active', true)
            ->exists();

        $territory = $version->territory;
        $fileName = $version->file_name;

        DB::transaction(function () use ($version, $wasActive, $territory) {
            $version->delete();

            // Only promote the latest remaining version if the deleted one was active!
            if ($wasActive) {
                $latestVersionLeft = Version::where('territory', $territory)
                    ->latest('id')
                    ->first();

                // $latestVersionLeft is already a Version model—no extra Version::find() needed!
                $latestVersionLeft?->update([
                    'is_active' => true,
                ]);
            }

            // Clean up any departments in this territory that no longer have phones in ANY version
            Department::where('territory', $territory)
                ->whereNotExists(function ($query) {
                    $query->select(DB::raw(1))
                        ->from('phones')
                        ->whereColumn('phones.department_id', 'departments.id');
                })
                ->delete();
        });

        return back()->with('success', "Версия '{$fileName}' удалена.");
    }

    public function restore(int $id)
    {
        $targetVersion = Version::findOrFail($id);

        Version::where('territory', $targetVersion->territory)
            ->where('is_active', true)
            ->update(['is_active' => false]);

        $targetVersion->update(['is_active' => true]);

        return back()->with('success', "Версия [{$targetVersion->file_name}] активирована!");
    }

    public function fork(Version $version)
    {
        if ($version->is_manual) {
            return back()->with('error', 'Ручную копию можно создать только из исходной файловой версии.');
        }

        $rootFileVersionId = $version->id;

        $territoryLabel = match (strtolower($version->territory)) {
            'ekb' => 'ЕКБ',
            'krg' => 'КРГ',
            default => mb_strtoupper($version->territory),
        };

        try {
            $manualIndex = DB::transaction(function () use ($version, $rootFileVersionId, $territoryLabel) {
                // 3. Lock the root file version row to eliminate race conditions (parallel requests wait here)
                $rootVersion = Version::where('id', $rootFileVersionId)
                    ->lockForUpdate()
                    ->first();

                if (! $rootVersion) {
                    throw new \DomainException('Исходная файловая версия не найдена.');
                }


                // 5. Enforce max 2 manual versions safely inside the lock
                $manualCount = Version::where('parent_version_id', $rootFileVersionId)
                    ->where('is_manual', true)
                    ->count();

                if ($manualCount >= 2) {
                    throw new \DomainException('Для этой файловой версии уже создано максимум 2 ручные копии.');
                }

                $manualIndex = $manualCount + 1;

                // 6. Deactivate current active version(s) for this territory
                Version::where('territory', $version->territory)
                    ->where('is_active', true)
                    ->update(['is_active' => false]);

                // 7. Calculate next version_number for this territory
                $nextVersionNumber = (Version::where('territory', $version->territory)->max('version_number') ?? 0) + 1;

                // 8. Create the new manual version
                $newVersion = Version::create([
                    'territory'         => $version->territory,
                    'version_number'    => $nextVersionNumber,
                    'is_manual'         => true,
                    'parent_version_id' => $rootFileVersionId,
                    'file_name'         => $version->file_name,
                    'comment'           => "[{$territoryLabel}] {$manualIndex}-я ручная копия (из версии №{$version->version_number})",
                    'records_count'     => $version->records_count,
                    'departments_count' => $version->departments_count,
                    'is_active'         => true,
                    'last_update'       => now(),
                ]);

                // 9. Deep-copy departments and their phones
                $version->load('departments.phones');

                foreach ($version->departments as $department) {
                    $newDepartment = $department->replicate(['version_id']);
                    $newDepartment->version_id = $newVersion->id;
                    $newDepartment->save();

                    foreach ($department->phones as $phone) {
                        $newPhone = $phone->replicate(['version_id', 'department_id']);
                        $newPhone->version_id = $newVersion->id;
                        $newPhone->department_id = $newDepartment->id;
                        $newPhone->save();
                    }
                }

                return $manualIndex;
            });
        } catch (\DomainException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with(
            'success',
            "[{$territoryLabel}] Создана {$manualIndex}-я редактируемая копия версии."
        );
    }
}
