# Order of Penance question rename

The collection previously exposed at `GET /api/order-of-penance/preliminary-questions` now uses `GET /api/order-of-penance/prep-questions`. The Order of Penance navigation relation changes from `preliminary-questions` to `prep-questions`. Clients must update both the URL and relation name. Gospel saying URLs and their questions are unchanged.

Migration 00020 renames the prep and Gospel saying question tables. Existing API instances query the old names, so stop them before applying the migration and deploy the updated API together with the schema change. Plan a maintenance window; no compatibility aliases are provided. Back up the database before deployment.

To roll back the application, stop the new API and reverse the table, constraint, and sequence renames in migration 00020 before starting the old API. Preserve any data written since deployment; restoring a backup alone would discard those writes. Coordinate the rollback with client changes to the route and relation.
