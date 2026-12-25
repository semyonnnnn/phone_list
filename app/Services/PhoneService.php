<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;
use RuntimeException;
///////////////////////////////////
use App\Repositories\PhoneRepository;
use App\Repositories\DepartmentRepository;
use App\Models\Department;
use App\Models\Phone;
use App\Models\Territory;
use App\Models\Version;

class PhoneService
{
    public const MAX_FILE_VERSIONS_PER_TERRITORY = 2;

    // Injected by the container; no manual wiring needed.
    public function __construct(
        private PhoneRepository $phoneRepository,
        private DepartmentRepository $departmentRepository,
    ) {}

    // Types are `mixed` on purpose: the controller passes $request->input() straight
    // through, exactly as before, so behavior is unchanged.
    public function index(mixed $search, mixed $department, string $territory): array
    {
        $activeVersionIds = Version::where('is_active', true)->pluck('id')->all();
        $paginated = $this->phoneRepository->paginate($search, $department, $territory, $activeVersionIds, 15);

        // The rows arrive already ordered, and groupBy keeps first-appearance order,
        // so the departments come out in the right order without sorting again.
        $departments = $paginated
            ->getCollection()
            ->groupBy('department_id')
            ->map(fn($group) => [
                'group' => [
                    'id'             => $group->first()->department_id,
                    'name'           => $group->first()->group,
                    'territory_id'   => $group->first()->territory_id,
                    'territory_name' => $group->first()->territory_name,
                    'version'        => $group->first()->version_id,
                ],
                'phones' => $group->filter(fn($row) => $row->id !== null)->values()->all(),
            ])
            ->values()
            ->all();


        return [
            'departments' => $departments,
            'allGroups' => $this->departmentRepository->namesOrdered(),
            'totalDatabaseCount' => $this->phoneRepository->count(),
            'pagination' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'links' => $paginated->linkCollection(),
                'total' => $paginated->total(),
            ],
        ];
    }

    public function upload(UploadedFile $file, int $territoryId, ?string $comment = null): void
    {
        $territory = Territory::findOrFail($territoryId);

        $fileVersionsCount = Version::where('territory_id', $territory->id)
            ->where('is_manual', false)
            ->count();

        if ($fileVersionsCount >= self::MAX_FILE_VERSIONS_PER_TERRITORY) {
            throw ValidationException::withMessages([
                'file' => 'Достигнут лимит загруженных файлов для этой территории (максимум ' . self::MAX_FILE_VERSIONS_PER_TERRITORY . '). Удалите старую файловую версию перед загрузкой новой.',
            ]);
        }

        $rawRows = $this->fetchParsedRows($file);
        $cleanRows = $this->sanitizeRows($rawRows);

        if ($cleanRows === []) {
            return;
        }

        DB::transaction(function () use ($cleanRows, $territory, $file, $comment) {
            Territory::whereKey($territory->id)->lockForUpdate()->first();

            $lockedCount = Version::where('territory_id', $territory->id)
                ->where('is_manual', false)
                ->count();

            if ($lockedCount >= self::MAX_FILE_VERSIONS_PER_TERRITORY) {
                throw ValidationException::withMessages([
                    'file' => 'Достигнут лимит загруженных файлов для этой территории (максимум ' . self::MAX_FILE_VERSIONS_PER_TERRITORY . '). Удалите старую файловую версию перед загрузкой новой.',
                ]);
            }

            $departmentNames = collect($cleanRows)->pluck('group')->unique()->values()->all();

            // 1. Create the version FIRST so we have $version->id ready!
            $version = $this->createActiveVersion(
                territory: $territory,
                fileName: $file->getClientOriginalName(),
                recordsCount: count($cleanRows),
                departmentsCount: count($departmentNames),
                fileIndex: $lockedCount + 1,
                customComment: $comment,
            );

            // 2. Pass $version->id and $territory->id into syncByName()!
            $departmentIds = $this->departmentRepository->syncByName($departmentNames, $territory->id, $version->id);

            // 3. Map & sync phones for this version
            $phoneRows = $this->mapPhoneRows($cleanRows, $departmentIds, $version->id);
            $this->phoneRepository->syncForVersion($phoneRows, $version->id);
        });
    }



    // Takes $validated['departments']. The service never builds an HTTP response;
    // a name clash is thrown as a ValidationException instead.
    public function update(array $departments): void
    {
        $nameErrors = [];
        $phoneErrors = [];
        $seenNames = [];
        $seenPhoneExt = [];
        $departmentIdByIndex = [];
        $activeVersionIds = Version::where('is_active', true)->pluck('id')->all();

        // Collect all phone IDs being updated in this batch so DB checks
        // don't falsely conflict with rows that are being overwritten right now.
        $payloadPhoneIds = collect($departments)
            ->pluck('phones')
            ->flatten(1)
            ->pluck('id')
            ->filter()
            ->all();

        foreach ($departments as $depIndex => $department) {
            $group = $department['group'] ?? null;
            $firstPhoneId = $department['phones'][0]['id'] ?? null;

            if (!empty($group) && $firstPhoneId) {
                $departmentId = $this->phoneRepository->departmentIdOf($firstPhoneId);
                $departmentIdByIndex[$depIndex] = $departmentId;

                $takenInDb = $this->departmentRepository->uniqueBindExists($group, $departmentId, $activeVersionIds);
                $key = mb_strtolower($group['name']) . '|' . ($group['territory_id'] ?? '');
                $takenInPayload = isset($seenNames[$key]);
                $seenNames[$key] = true;

                if ($takenInDb || $takenInPayload) {
                    $nameErrors["departments.{$depIndex}.group"] = "Отдел с названием «{$group['name']}» уже существует.";
                }
            }

            foreach ($department['phones'] ?? [] as $phoneIndex => $phoneData) {
                $phoneId   = $phoneData['id'] ?? null;
                $phone     = $this->clean($phoneData['phone'] ?? null);
                $extension = $this->clean($phoneData['extension'] ?? null);

                if (!$phoneId || $phone === '') {
                    continue;
                }

                $pairKey = mb_strtolower($phone) . '|' . mb_strtolower($extension);
                $takenInPayload = isset($seenPhoneExt[$pairKey]);
                $seenPhoneExt[$pairKey] = true;

                $existsInDb = Phone::whereIn('version_id', $activeVersionIds)
                    ->where('phone', $phone)
                    ->when(
                        $extension === '',
                        fn($q) => $q->whereNull('extension'),
                        fn($q) => $q->where('extension', $extension)
                    )
                    ->whereNotIn('id', $payloadPhoneIds)
                    ->exists();


                if ($existsInDb || $takenInPayload) {
                    $phoneErrors["departments.{$depIndex}.phones.{$phoneIndex}.phone"] = $extension !== ''
                        ? "Телефон '{$phone}' с добавочным '{$extension}' уже существует."
                        : "Телефон '{$phone}' уже существует.";
                }
            }
        }

        $allErrors = array_merge($nameErrors, $phoneErrors);
        if (!empty($allErrors)) {
            throw ValidationException::withMessages($allErrors);
        }

        DB::transaction(function () use ($departments, $departmentIdByIndex, $payloadPhoneIds) {
            $selectedBossIds = collect($departments)
                ->pluck('phones')
                ->flatten(1)
                ->filter(fn($phoneData) => !empty($phoneData['isBoss']))
                ->pluck('id')
                ->values();

            foreach ($departments as $depIndex => $department) {
                $phones = $department['phones'] ?? [];
                $group  = $department['group'] ?? null;

                if (empty($phones)) {
                    continue;
                }

                foreach ($phones as $phoneData) {
                    $cabinet   = $this->clean($phoneData['cabinet'] ?? null);
                    $ip        = $this->clean($phoneData['ip'] ?? null);
                    $person    = $this->clean($phoneData['person'] ?? null);
                    $phone     = $this->clean($phoneData['phone'] ?? null);
                    $extension = $this->clean($phoneData['extension'] ?? null);
                    $position  = $this->clean($phoneData['position'] ?? null);
                    $comment   = $this->clean($phoneData['comment'] ?? null);

                    $this->phoneRepository->updateEditable(
                        $phoneData['id'],
                        $cabinet === '' ? null : $cabinet,
                        $ip === '' ? null : $ip,
                        (bool) ($phoneData['isMiniBoss'] ?? false),
                        $person === '' ? null : $person,
                        $phone === '' ? null : $phone,
                        $extension === '' ? null : $extension,
                        $position === '' ? null : $position,
                        $comment === '' ? null : $comment,
                    );
                }

                // Rename, reusing the id found in the pre-check.
                if (!empty($group) && isset($departmentIdByIndex[$depIndex])) {
                    $this->departmentRepository->change($departmentIdByIndex[$depIndex], $group);
                }
            }

            foreach ($selectedBossIds as $bossId) {
                $this->phoneRepository->setBoss($bossId);
            }

            $editedVersionIds = Phone::whereIn('id', $payloadPhoneIds)
                ->distinct()
                ->pluck('version_id');

            Version::whereIn('id', $editedVersionIds)->update([
                'last_update' => now(),
            ]);
        });
    }

    public function getExport()
    {
        $activeVersionIds = Version::where('is_active', true)->pluck('id')->all();

        return Phone::query()
            ->join('departments', 'departments.id', '=', 'phones.department_id')
            ->leftJoin('territories', 'territories.id', '=', 'departments.territory_id')
            ->whereIn('phones.version_id', $activeVersionIds)
            ->select(
                'phones.*',
                'departments.name as group',
                'departments.id as department_id',
                'departments.territory_id as territory_id',
                'territories.name as territory_name'
            )
            ->orderBy('territories.sort_order')
            ->orderBy('phones.id')
            ->get()
            ->map(function ($phone) {
                return [
                    'department_id'  => $phone->department_id,
                    'territory_id'   => $phone->territory_id,
                    'territory_name' => $phone->territory_name,
                    'group'          => $phone->group,
                    'person'         => $phone->person,
                    'extension'      => $phone->extension,
                    'phone'          => $phone->phone,
                    'cabinet'        => $phone->cabinet ?? '',
                    'ip'             => $phone->ip ?? '',
                    'isBoss'         => (bool) ($phone->is_boss ?? $phone->isBoss),
                    'isMiniBoss'     => (bool) ($phone->is_miniboss ?? $phone->isMiniBoss),
                    'position'       => $phone->position ?? '',
                    'comment'        => $phone->comment ?? '',
                ];
            });
    }


    // One place for sanitizing, used by both upload() and update().
    private function clean(mixed $value): string
    {
        // trim() added: the queries no longer call TRIM(), so stray spaces must never reach the database.
        return trim(strip_tags((string) $value));
    }

    private function fetchParsedRows(UploadedFile $file): array
    {
        $response = Http::attach(
            'file',
            file_get_contents($file->getRealPath()),
            $file->getClientOriginalName()
        )->post('http://python:5000/files/upload');

        if (!$response->successful()) {
            throw new RuntimeException($response->body());
        }

        $rows = $response->json('data');

        return is_array($rows) ? $rows : [];
    }

    private function sanitizeRows(array $rows): array
    {
        $cleanRows = [];

        foreach ($rows as $row) {
            $fileId = $this->clean($row['file_id'] ?? '');
            $group  = $this->clean($row['group'] ?? '');

            // Skip rows missing either file_id or group upfront so records_count stays accurate!
            if ($fileId === '' || $group === '') {
                continue;
            }

            $extension = $this->clean($row['extension'] ?? '');

            $cleanRows[] = [
                'group' => $this->normalizeMixedScript($this->clean((string) ($row['group'] ?? ''))),
                'person'    => $this->clean($row['person'] ?? ''),
                'extension' => $extension !== '' ? $extension : null,
                'phone'     => $this->clean($row['phone'] ?? ''),
                'file_id'   => $fileId,
            ];
        }

        return $cleanRows;
    }

    private function createActiveVersion(
        Territory $territory,
        string $fileName,
        int $recordsCount,
        int $departmentsCount,
        int $fileIndex = 1,
        ?string $customComment = null
    ): Version {
        Version::where('territory_id', $territory->id)->update(['is_active' => false]);

        $latestNumber = Version::where('territory_id', $territory->id)
            ->lockForUpdate()
            ->max('version_number') ?? 0;

        $cleanedComment = $customComment !== null ? $this->clean($customComment) : '';
        $comment = $cleanedComment !== ''
            ? $cleanedComment
            : "[{$territory->name}] {$fileIndex}-я загрузка файла";

        return Version::create([
            'territory_id'      => $territory->id,
            'version_number'    => $latestNumber + 1,
            'is_manual'         => false,
            'parent_version_id' => null,
            'file_name'         => $fileName,
            'comment'           => $comment,
            'records_count'     => $recordsCount,
            'departments_count' => $departmentsCount,
            'is_active'         => true,
            'last_update'       => now(),
        ]);
    }

    private function normalizeMixedScript(string $text): string
    {
        // Strip invisible formatting characters (zero-width spaces, soft hyphens, BOM)
        $text = preg_replace('/\p{Cf}/u', '', $text) ?? $text;

        $map = [
            'A' => 'А',
            'B' => 'В',
            'C' => 'С',
            'E' => 'Е',
            'H' => 'Н',
            'K' => 'К',
            'M' => 'М',
            'O' => 'О',
            'P' => 'Р',
            'T' => 'Т',
            'X' => 'Х',
            'a' => 'а',
            'c' => 'с',
            'e' => 'е',
            'o' => 'о',
            'p' => 'р',
            'x' => 'х',
            'y' => 'у',
        ];

        return preg_replace_callback(
            '/(?<=\p{Cyrillic})[ABCEHKMOPTXaceopxy]|[ABCEHKMOPTXaceopxy](?=\p{Cyrillic})/u',
            fn(array $m) => $map[$m[0]],
            $text
        ) ?? $text;
    }




    private function mapPhoneRows(array $cleanRows, array $departmentIds, int $versionId): array
    {
        $phoneRows = [];

        foreach ($cleanRows as $row) {
            $phoneRows[] = [
                'version_id'    => $versionId,
                'department_id' => $departmentIds[$row['group']],
                'person'        => $row['person'],
                'extension'     => $row['extension'],
                'phone'         => $row['phone'],
                'file_id'       => $row['file_id'],
            ];
        }

        return $phoneRows;
    }
}
