# Design Log 006 — Rebrand from Thursday to myTask

## Background

The application was originally named "Thursday" (inspired by Monday.com). The decision was made to rebrand to "myTask" for a more descriptive, product-oriented name.

## Problem

All references to "Thursday" across the codebase — UI, configuration, database, container, documentation — need to be updated to "myTask" / "mytask".

## Design

Simple find-and-replace rebrand across all layers:

| Layer | Old | New |
|-------|-----|-----|
| UI title / header | Thursday | myTask |
| HTML `<title>` | Thursday | myTask |
| Package names | `thursday-app`, `thursday-server` | `mytask-app`, `mytask-server` |
| Database name | `thursday_db` | `mytask_db` |
| Podman container | `thursday-postgres` | `mytask-postgres` |
| DB start script | `CONTAINER_NAME="thursday-postgres"` | `CONTAINER_NAME="mytask-postgres"` |
| `.env` connection string | `thursday_db` | `mytask_db` |
| Fallback connection strings | `thursday_db` | `mytask_db` |
| README / docs | Thursday | myTask |

**Not changed:**
- Design log historical content (001–005) — kept as-is for historical accuracy
- Filesystem directory name (`thursday-app`) — would require re-cloning or path updates everywhere
- `.claude/settings.local.json` — contains filesystem paths

## Implementation Plan

Single phase — direct renaming.

### Phase 6.1: Rebrand All References

1. Rename PostgreSQL database via `ALTER DATABASE`
2. Rename Podman container via `podman rename`
3. Update `server/.env`, `server/src/db/index.ts`, `server/drizzle.config.ts`
4. Update `package.json` and `package-lock.json` names
5. Update `client/index.html` title
6. Update `scripts/start_db.sh`
7. Update `README.md` and `design-log/README.md`
8. Verify server connects to renamed database

## Implementation Results

### Phase 6.1 Results

All changes applied successfully:

- **Database**: `ALTER DATABASE thursday_db RENAME TO mytask_db` — confirmed working
- **Podman container**: `podman rename thursday-postgres mytask-postgres` — confirmed running
- **Config files**: `.env`, `db/index.ts`, `drizzle.config.ts` — all updated
- **Package names**: Both root and server `package.json` / `package-lock.json` updated
- **UI**: HTML title and header already showed "myTask" (updated via component)
- **Scripts**: `start_db.sh` updated with new container and DB names
- **Docs**: `README.md` fully rewritten, `design-log/README.md` title updated
- **Server restart**: Verified API returns data from `mytask_db` successfully

### Deviations

None. Straightforward rename with no complications.
