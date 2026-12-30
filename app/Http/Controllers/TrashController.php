<?php

namespace App\Http\Controllers;

use App\Models\Department;
use App\Models\Phone;
use App\Models\Territory;
use App\Models\Version;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class TrashController extends Controller
{
    public function index(Request $request): Response
    {
        $userId = Auth::id();
        $territory = $request->input('territory');
        $search = trim((string) $request->input('search', ''));
        $perPage = 12;

        $latestDeletedPhoneSub = Phone::query()
            ->select('department_id', DB::raw('MAX(updated_at) as latest_phone_deleted_at'))
            ->where('is_deleted', true)
            ->groupBy('department_id');

        $query = Department::query()
            ->leftJoin('phones', function ($join) {
                $join->on('phones.department_id', '=', 'departments.id')
                    ->where('phones.is_deleted', true);
            })
            ->leftJoinSub($latestDeletedPhoneSub, 'latest_deleted_phones', function ($join) {
                $join->on('latest_deleted_phones.department_id', '=', 'departments.id');
            })
            ->leftJoin('territories', 'territories.id', '=', 'departments.territory_id')
            ->leftJoin('versions', 'versions.id', '=', 'departments.version_id')
            ->where(function ($q) {
                $q->where('departments.is_deleted', true)
                    ->orWhereNotNull('phones.id');
            })
            ->select(
                'phones.id as phone_id',
                'phones.person',
                'phones.phone',
                'phones.extension',
                'phones.cabinet',
                'phones.position',
                'phones.comment',
                'phones.ip',
                'phones.isBoss',
                'phones.isMiniBoss',
                'phones.is_deleted as phone_is_deleted',
                'phones.updated_at as phone_updated_at',
                'departments.id as department_id',
                'departments.name as department_name',
                'departments.territory_id as territory_id',
                'departments.version_id as version_id',
                'departments.is_deleted as department_is_deleted',
                'departments.updated_at as department_updated_at',
                'territories.name as territory_name',
                'territories.code_name as territory_code',
                'versions.version_number as version_number',
                'versions.file_name as version_file_name',
                'versions.comment as version_comment',
                'versions.is_active as version_is_active'
            )
            ->orderByRaw(
                'CASE WHEN latest_deleted_phones.latest_phone_deleted_at IS NOT NULL AND latest_deleted_phones.latest_phone_deleted_at > departments.updated_at THEN latest_deleted_phones.latest_phone_deleted_at ELSE departments.updated_at END DESC'
            )
            ->orderByDesc('departments.id')
            ->orderByDesc('phones.updated_at')
            ->orderByDesc('phones.id');

        if ($territory !== null && $territory !== 'all' && ctype_digit((string) $territory)) {
            $query->where('departments.territory_id', (int) $territory);
        }

        if ($search !== '') {
            $like = '%' . addcslashes($search, '%_\\') . '%';
            $query->where(function ($q) use ($like) {
                $q->where('phones.person', 'like', $like)
                    ->orWhere('phones.phone', 'like', $like)
                    ->orWhere('phones.extension', 'like', $like)
                    ->orWhere('phones.cabinet', 'like', $like)
                    ->orWhere('phones.position', 'like', $like)
                    ->orWhere('phones.comment', 'like', $like)
                    ->orWhere('phones.ip', 'like', $like)
                    ->orWhere('departments.name', 'like', $like)
                    ->orWhere('versions.file_name', 'like', $like)
                    ->orWhere('versions.comment', 'like', $like);
            });
        }

        $paginator = $query->paginate($perPage)->withQueryString();

        $grouped = [];
        foreach ($paginator->items() as $row) {
            $depId = (int) $row->department_id;

            if (! isset($grouped[$depId])) {
                $grouped[$depId] = [
                    'group' => [
                        'id'                => $depId,
                        'name'              => $row->department_name ?? '',
                        'territory_id'      => (int) $row->territory_id,
                        'territory_name'    => $row->territory_name ?? '',
                        'territory_code'    => $row->territory_code ?? '',
                        'is_deleted'        => (bool) $row->department_is_deleted,
                        'version_id'        => (int) $row->version_id,
                        'version_number'    => $row->version_number !== null ? (int) $row->version_number : null,
                        'version_file_name' => $row->version_file_name ?? '',
                        'version_comment'   => $row->version_comment ?? '',
                        'version_is_active' => (bool) $row->version_is_active,
                    ],
                    'phones' => [],
                ];
            }

            if ($row->phone_id !== null) {
                $grouped[$depId]['phones'][] = [
                    'id'         => (int) $row->phone_id,
                    'person'     => $row->person ?? '',
                    'phone'      => $row->phone ?? '',
                    'extension'  => $row->extension ?? '',
                    'cabinet'    => $row->cabinet ?? '',
                    'position'   => $row->position ?? '',
                    'comment'    => $row->comment ?? '',
                    'ip'         => $row->ip ?? '',
                    'isBoss'     => (bool) $row->isBoss,
                    'isMiniBoss' => (bool) $row->isMiniBoss,
                    'is_deleted' => (bool) $row->phone_is_deleted,
                ];
            }
        }

        $totalDeletedDepartments = Department::where('is_deleted', true)->count();
        $totalDeletedPhones = Phone::where('is_deleted', true)->count();

        return Inertia::render('trash/index', [
            'auth' => [
                'user_id'          => $userId,
                'is_authenticated' => $userId !== null,
            ],
            'departments' => array_values($grouped),
            'pagination' => [
                'current_page' => $paginator->currentPage(),
                'last_page'    => $paginator->lastPage(),
                'per_page'     => $paginator->perPage(),
                'total'        => $paginator->total(),
                'from'         => $paginator->firstItem(),
                'to'           => $paginator->lastItem(),
                'links'        => $paginator->linkCollection()->toArray(),
            ],
            'counts' => [
                'departments' => $totalDeletedDepartments,
                'phones'      => $totalDeletedPhones,
            ],
            'filters' => [
                'territory' => $territory ?? 'all',
                'search'    => $search,
            ],
            'territories' => Territory::ordered()->get(['id', 'name', 'code_name', 'sort_order']),
        ]);
    }

    public function restorePhone(int $id): RedirectResponse
    {
        $phone = Phone::with('department')->findOrFail($id);

        $duplicateExists = Phone::where('version_id', $phone->version_id)
            ->where('phone', $phone->phone)
            ->where('extension', $phone->extension)
            ->where('is_deleted', false)
            ->whereKeyNot($phone->id)
            ->exists();

        if ($duplicateExists) {
            return back()->with('error', 'В справочнике уже есть активная запись с таким телефоном и добавочным.');
        }

        DB::transaction(function () use ($phone) {
            if ($phone->department && $phone->department->is_deleted) {
                $phone->department->update(['is_deleted' => false]);
            }

            $phone->update(['is_deleted' => false]);

            Version::where('id', $phone->version_id)->update([
                'last_update' => now(),
            ]);
        });

        return back()->with('success', "Запись «{$phone->person}» восстановлена.");
    }

    public function restoreDepartment(int $id): RedirectResponse
    {
        $department = Department::findOrFail($id);

        $duplicateDep = Department::where('version_id', $department->version_id)
            ->where('territory_id', $department->territory_id)
            ->where('name', $department->name)
            ->where('is_deleted', false)
            ->whereKeyNot($department->id)
            ->exists();

        if ($duplicateDep) {
            return back()->with('error', 'В справочнике уже существует активный отдел с таким названием.');
        }

        DB::transaction(function () use ($department) {
            $department->update(['is_deleted' => false]);
            $department->phones()->where('is_deleted', true)->update(['is_deleted' => false]);

            Version::where('id', $department->version_id)->update([
                'last_update' => now(),
            ]);
        });

        return back()->with('success', "Отдел «{$department->name}» и его записи восстановлены.");
    }

    public function destroyPhone(int $id): RedirectResponse
    {
        $phone = Phone::findOrFail($id);
        $versionId = $phone->version_id;
        $person = $phone->person;

        DB::transaction(function () use ($phone, $versionId) {
            $phone->delete();

            Version::where('id', $versionId)->update([
                'last_update' => now(),
            ]);
        });

        return back()->with('success', "Запись «{$person}» удалена безвозвратно.");
    }

    public function destroyDepartment(int $id): RedirectResponse
    {
        $department = Department::findOrFail($id);
        $versionId = $department->version_id;
        $name = $department->name;

        DB::transaction(function () use ($department, $versionId) {
            $department->phones()->delete();
            $department->delete();

            Version::where('id', $versionId)->update([
                'last_update' => now(),
            ]);
        });

        return back()->with('success', "Отдел «{$name}» удалён безвозвратно.");
    }

    public function empty(): RedirectResponse
    {
        DB::transaction(function () {
            $affectedVersionIds = Phone::where('is_deleted', true)
                ->pluck('version_id')
                ->merge(
                    Department::where('is_deleted', true)->pluck('version_id')
                )
                ->unique()
                ->all();

            Phone::where('is_deleted', true)->delete();
            Department::where('is_deleted', true)->delete();

            if (! empty($affectedVersionIds)) {
                Version::whereIn('id', $affectedVersionIds)->update([
                    'last_update' => now(),
                ]);
            }
        });

        return back()->with('success', 'Корзина полностью очищена.');
    }
}
