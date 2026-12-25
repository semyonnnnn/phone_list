# make

- header & filter bar layout refactor (across `/`, `/versions`, and `/trash`):
  - 1. group page navigation icons (`Home`, `Versions`, `Trash`) together on the left side of `app-layout.tsx` with active-route `#f3d458` highlighting
  - 2. move the search bar to the right side of the header beside `Download` and `Logout` (with a solid light/white background so it stays readable over the checkerboard header)
  - 3. move `DepartmentDropdown` (and its `+` add department button) out of the header and into the second-row filter/pagination wrapper in `phones/index.tsx`
  - 4. disambiguate `TerritorySwitch` label when set to `'all'` (e.g., `ВСЕ ТЕРРИТОРИИ ⇄` or `ТЕРР: ВСЕ ⇄`) so it does not clash with `Все отделы...` right beside it
  - 5. enforce/disable the `+` add department action when no active file-based version exists for the selected territory (or when `'all'` is selected)

---

- dynamic territories & layout configuration (3rd tab `Территории` inside `/versions`):
  - 4. build `TerritoriesSection.tsx` as 3rd tab (`Версии` | `Загрузка` | `Территории`) in `versions/index.tsx`:
    - a. add custom territory form (`name` label, enforcing `Territory::MAX_TERRITORIES = 5`)
    - b. edit territory name & delete territory with destructive confirmation modal warning about cascade-deleting all its versions, departments, and phones
    - c. reorder territories (`sort_order` up/down or drag) and sync order across `GlobalSwitch`, `UploadsSection`, `VersionsSection`, `ForkVersionModal`, directory view, and exports

---

- trashbin functionality (`/trash`) [LAST]:
  - 1. migration: add `deleted_at` (or `is_deleted`) to `departments` and `phones` tables + apply `SoftDeletes` (or custom `whereNull('deleted_at')` scopes) on all active directory, search, export, and fork queries
  - 2. soft-delete department (`DepartmentController::destroy`):
    - a. set `deleted_at = now()` on department and cascade soft-delete its active phones
    - b. append ` [DELETED #<id>]` to `departments.name` to prevent `unique(version_id, name, territory_id)` collisions
  - 3. soft-delete person (`PhoneController::destroy`): set `deleted_at = now()` on the phone record
  - 4. build `TrashController` & `/trash` page (`resources/js/pages/trash/index.tsx`):
    - a. list soft-deleted departments and phones scoped to active `version_id`s (with territory filter and item counts)
    - b. restore department (`POST /trash/departments/{id}/restore`): strip ` [DELETED #<id>]` suffix; block restore with error if an active duplicate `(version_id, name, territory_id)` already exists; restore its soft-deleted phones (checking each for `(phone, extension)` collisions)
    - c. restore person (`POST /trash/phones/{id}/restore`): block restore with error if an active duplicate `(phone, extension)` already exists in the same `version_id` (allowing duplicate `person` names); auto-restore or require parent department if department is also deleted
    - d. force-delete single item or empty trash (`DELETE /trash/...`) permanently

---

# fix

- ...
