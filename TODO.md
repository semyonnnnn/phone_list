MAKE

- versions:
  - b. page [visuals]
    - 7. changing/deleting => db
      - 7.3 update "last_update = now()" ONLY when actual phones/departments inside the version change
    - i. save is not working [probably because of versioning - check how departments/phones save to active version]
    - k. manual edits behavior:
      - 1.1 save into manual version by default (auto-fork from file version on first manual edit; overwrite active manual version on subsequent edits)
      - 1.2 allow up to 2 manual versions per file version
      - 1.3 when creating a third manual version, prompt user to choose which existing manual version to replace
      - 1.4 preserve inactive manual versions until explicitly replaced
    - l. trashbin functionality, send deleted stuff there [LAST]
      - 1. soft-delete departments/phones ("deleted_at") [version wise]
      - 2. append "[DELETED #<id>]" to department name on delete to avoid unique(version_id, name, territory) collisions; strip on restore + block restore if active duplicate name exists
    - m. version limits:
      - 1. max 2 file-based versions per territory
      - 2. max 2 manual versions per file-based version
      - 3. total: 6 versions per territory, 12 across both territories
      - 4. warn before replacing a file version when the territory limit is exceeded; replacing a file version also removes its associated manual versions
      - 5. reverting to a file version makes its manual versions inactive, without automatically deleting them

---

- how many regions per body
- ability to make custom territory buttons
- sorting of territories

---

FIX

- ...