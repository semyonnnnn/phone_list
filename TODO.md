# make

- settings / versions page (unified uploads + versions management):
  - 2. move file upload UI out of the main header and empty-db placeholder onto this unified page (replace empty-db upload buttons with a single link to this page; clean header to `[versions/home | trashbin] [download] [logout]`)
  - 3. upload limits, naming & tracking:
    - a. decide how many uploaded file versions are allowed per territory (and retention/cleanup rules)
    - b. add custom naming / comment input during upload so uploaded files can be told apart easily
    - c. add territory switch / filter inside the versions section on the settings/versions page
  - 4. fork manual copy from `/versions` page (allowing choice between file-based version or existing manual copy, up to 2 manual copies per file)
  - 5. trashbin functionality, send deleted stuff there [LAST]:
    - a. soft-delete departments/phones (`deleted_at`) scoped per `version_id`
    - b. append ` [DELETED #<id>]` to department name on delete to avoid `unique(version_id, name, territory)` collisions; strip on restore + block restore if an active duplicate name exists

---

- dynamic territories & layout configuration:
  - 1. custom territory buttons (move off hardcoded enum/constants to DB-backed territories)
  - 2. sorting of territories (`sort_order` across switches, upload list, versions, and directory view)
  - 3. configurable number of regions/territories per body (grouping/filtering rules for display and export)

---

# fix

- ...
