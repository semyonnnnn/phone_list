<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
////////////////////////////////////
use App\Http\Requests\PhoneUpdateRequest;
use App\Services\PhoneService;
use App\Models\Territory;
use App\Http\Requests\PhoneIndexRequest;
use App\Http\Requests\PhoneStoreRequest;
use App\Models\Phone;
use App\Models\Department;
use App\Models\Version;
use Illuminate\Support\Facades\DB;

class PhoneController extends Controller
{
    /**
     * Display the main view with paginated phone records, search, and auth data.
     */
    public function index(PhoneIndexRequest $r, PhoneService $phones)
    {
        $userId = Auth::id();
        $search = $r->input('search');
        $departmentFilter = $r->input('department');
        $territory = $r->input('territory');

        $page = $phones->index($search, $departmentFilter, $territory);

        $result = [
            'auth' => [
                'user_id' => $userId,
                'is_authenticated' => $userId !== null,
            ],
            'activeVersions' => Version::where('is_active', true)
                ->with([
                    'territory:id,name,sort_order,code_name',
                    'manualCopies:id,parent_version_id,version_number,comment',
                ])
                ->get(['id', 'territory_id', 'version_number', 'is_manual', 'file_name'])
                ->keyBy('territory_id'),


            'departments' => $page['departments'],
            'allGroups' => $page['allGroups'],
            'totalDatabaseCount' => $page['totalDatabaseCount'],
            'pagination' => $page['pagination'],

            'filters' => [
                'search' => $search,
                'department' => $departmentFilter,
                // The hook compares its switch state with this value. Without it,
                // the hook always falls back to 'all' and never sends 'all' as a change.
                'territory' => $territory,
            ],
            'territories' => Territory::ordered()->get(['id', 'name', 'sort_order', 'code_name']),

        ];

        return Inertia::render('phones/index', $result);
    }

    public function update(PhoneUpdateRequest $r, PhoneService $phones)
    {
        $phones->update($r->validated()['departments']);

        return redirect()
            ->back()
            ->with('success', 'Справочник успешно обновлен.');
    }

    public function store(PhoneStoreRequest $r)
    {
        $data = $r->validated();
        $department = Department::findOrFail($data['department_id']);

        try {
            DB::transaction(function () use ($data, $department) {
                Phone::create([
                    'version_id'    => $department->version_id,
                    'department_id' => $department->id,
                    'person'        => $data['person'],
                    'extension'     => $data['extension'],
                    'phone'         => $data['phone'],
                    'cabinet'       => $data['cabinet'],
                    'ip'            => $data['ip'],
                    'isBoss'        => $data['isBoss'],
                    'isMiniBoss'    => $data['isMiniBoss'],
                ]);

                Version::where('id', $department->version_id)->update([
                    'last_update' => now(),
                ]);
            });
        } catch (\Illuminate\Database\UniqueConstraintViolationException) {
            throw \Illuminate\Validation\ValidationException::withMessages([
                'extension' => 'Запись с таким телефоном и добавочным номером уже существует в этой версии.',
            ]);
        }


        return back()->with('success', 'Запись успешно добавлена.');
    }

    public function destroy(int $id)
    {
        $phoneRecord = Phone::findOrFail($id);
        $versionId = $phoneRecord->version_id;

        DB::transaction(function () use ($phoneRecord, $versionId) {
            $phoneRecord->update([
                'is_deleted' => true,
            ]);

            Version::where('id', $versionId)->update([
                'last_update' => now(),
            ]);
        });

        $extPart = $phoneRecord->extension ? " доб {$phoneRecord->extension}" : '';

        return back()->with(
            'success',
            "Запись '{$phoneRecord->person} [тлф {$phoneRecord->phone}{$extPart}]' перемещена в корзину"
        );
    }
}
