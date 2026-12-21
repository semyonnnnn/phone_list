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
                'last_update' => now(),
            ]);
        }

        return back()->with('success', 'Комментарии успешно обновлены!');
    }

    public function destroy(int $id)
    {
        $version = Version::findOrFail($id);
        $wasActive = (bool) $version->is_active;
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
}
