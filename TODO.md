# make

- versions:
  - a. lock immutable file versions (`is_manual = false`) from edits:
    - 1. backend: add `mutable.version` middleware on `phones.*` and `departments.*` write routes to reject edits (`403` / flash error) when target version is `is_manual = false`
    - 2. frontend: pass active version mutability flags to main page; hide/disable edit, add, delete, and save controls when viewing an immutable file version
    - 3. frontend: show clear read-only banner on main page when active version is file-based (`is_manual = false`)

  - b. manual version creation & switching (`fork` flow):
    - 1. backend: add `POST /versions/{version}/fork` (`VersionController::fork`) to clone a file version's departments and phones into a new `is_manual = true` child version (`parent_version_id`) and set it active
    - 2. frontend: place `[Создать копию для редактирования]` button on both:
      - 2.1 the main page read-only banner (for instant 1-click editing when an admin lands on a file version)
      - 2.2 `VersionRow` on `/versions` (for any file-based version)
    - 3. reverting to a file version (`restore`) makes its manual versions inactive without deleting them

  - c. manual version limits (max 2 per file version):
    - 1. allow up to 2 manual versions per parent file version (`parent_version_id`)
    - 2. preserve inactive manual versions until explicitly replaced or deleted
    - 3. when clicking `[Создать копию для редактирования]` on a file version that already has 2 manual copies, prompt the admin to choose which existing manual copy to replace (or delete one first)

  - d. file version limits (max 2 per territory / 6 total per territory):
    - 1. enforce max 2 file-based versions (`is_manual = false`) per territory (max 6 versions total per territory, 12 across both)
    - 2. warn before uploading when the 2 file-version limit for that territory is reached; proceeding deletes the oldest file version (and cascades to its associated manual versions)

  - e. trashbin functionality, send deleted stuff there [LAST]:
    - 1. soft-delete departments/phones (`deleted_at`) scoped per `version_id`
    - 2. append ` [DELETED #<id>]` to department name on delete to avoid `unique(version_id, name, territory)` collisions; strip on restore + block restore if an active duplicate name exists

---

- how many regions per body
- ability to make custom territory buttons
- sorting of territories

---

# fix

- ...
