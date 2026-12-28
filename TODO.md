# make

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

- territory 5-letter code (`code`, max 5 chars): add to `territories` table/form; display on main dropdowns and `TerritoriesSection` (versions page)
- keep full territory `name` next to department headers on main page and pass into FastAPI `.docx` generator
- truncate long department names (`truncate` + `title` tooltip) when exceeding max width on main page and inside dropdowns
