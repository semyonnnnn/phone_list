# make

- navigation & header layout:
  - 1. pin permanent `[🏠]` Home icon to the far top-left of `app-layout.tsx` across all pages (`/` highlighted in `#f3d458`, dark `#222` on `/versions` and `/trash`)
  - 2. join `[🗂 | 🗑]` (Versions + Trashbin) as a single bordered capsule in `HeaderRightActions.tsx` (`[🗂 | 🗑] [Скачать] [Выйти]`)
  - 3. remove upload triggers from main header and `EmptyDbPlaceholder.tsx` (show neutral message to guests; link `[!]` to `/login`; show `"Панель версий →"` button when authenticated)

---

- versions & uploads management (`/versions`):
  - 1. enforce 2 file versions per territory (`MAX_FILE_VERSIONS_PER_TERRITORY = 2`) and 2 manual versions per file (`MAX_MANUAL_VERSIONS_PER_FILE = 2`)
  - 2. keep hard-delete on versions (`VersionController::destroy`), cascading cleanup of all departments/phones (including soft-deleted rows) for that `version_id`
  - 3. handle deleting a file version that has child manual copies (cascade-delete child copies with modal warning, or block until child copies are removed)
  - 4. add fork/create-copy action directly inside `/versions` (allowing selection between file-based version or existing manual copy)

---

- dynamic territories & layout configuration (3rd tab `Территории` inside `/versions`):
  - 1. create `territories` migration (`id`, `code` unique, `name`, `sort_order`, `regions_per_body` nullable, timestamps) & `Territory` Eloquent model
  - 2. seed default `ekb` (`ЕКБ`, `sort_order = 1`) and `krg` (`КРГ`, `sort_order = 2`) rows + add `cascadeOnDelete()` / `cascadeOnUpdate()` foreign keys from `versions.territory` and `departments.territory` -> `territories.code`
  - 3. share ordered `territories` globally via `HandleInertiaRequests::share()` and replace hardcoded PHP `Territory` enum & TypeScript `TERRITORIES` constants
  - 4. build `TerritoriesSection.tsx` as 3rd tab (`Версии` | `Загрузка` | `Территории`) in `versions/index.tsx`:
    - a. add custom territory form (`code` slug + `name` label)
    - b. delete territory with destructive confirmation modal warning about cascade-deleting all its versions, departments, and phones
    - c. reorder territories (`sort_order` up/down or drag) and sync order across `GlobalSwitch`, `UploadsSection`, `VersionsSection`, `ForkVersionModal`, directory view, and exports
    - d. configure `regions_per_body` setting and apply grouping/filtering rules to directory display and `.xlsx`/`.docx` export

---

- trashbin functionality (`/trash`) [LAST]:
  - 1. migration: add `deleted_at` (or `is_deleted`) to `departments` and `phones` tables + apply `SoftDeletes` (or custom `whereNull('deleted_at')` scopes) on all active directory, search, export, and fork queries
  - 2. soft-delete department (`DepartmentController::destroy`):
    - a. set `deleted_at = now()` on department and cascade soft-delete its active phones
    - b. append ` [DELETED #<id>]` to `departments.name` to prevent `unique(version_id, name, territory)` collisions
  - 3. soft-delete person (`PhoneController::destroy`): set `deleted_at = now()` on the phone record
  - 4. build `TrashController` & `/trash` page (`resources/js/pages/trash/index.tsx`):
    - a. list soft-deleted departments and phones scoped to active `version_id`s (with territory filter and item counts)
    - b. restore department (`POST /trash/departments/{id}/restore`): strip ` [DELETED #<id>]` suffix; block restore with error if an active duplicate `(version_id, name, territory)` already exists; restore its soft-deleted phones (checking each for `(phone, extension)` collisions)
    - c. restore person (`POST /trash/phones/{id}/restore`): block restore with error if an active duplicate `(phone, extension)` already exists in the same `version_id` (allowing duplicate `person` names); auto-restore or require parent department if department is also deleted
    - d. force-delete single item or empty trash (`DELETE /trash/...`) permanently

---

# fix

- ...
