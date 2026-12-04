# Audience duty migration

The audience examination API now uses `/api/audiences/:key/examination/duties` in place of `/api/audiences/:key/examination/responsibilities`. Item and nested question routes use `/duties/:dutyId` and `/duties/:dutyId/questions`. The examination's `responsibilities` link relation is now `duties`, and a question's `responsibility` relation is now `duty`. Question responses rename `audienceExaminationResponsibilityId` to `audienceExaminationDutyId`. Update consumers before switching traffic to the new API.

Migration 00019 renames the audience tables and question foreign key without copying rows. The old API queries the old table names and cannot run against the migrated database; the new API cannot run against the old schema. Schedule a maintenance window, stop old API instances, back up the database, apply migrations, deploy the new API, and then resume traffic. No compatibility aliases are provided.

To roll back, stop the new API and restore the pre-migration database backup together with the old API. This discards writes made after the backup; preserve or reconcile them before restoring. A zero-downtime rollout or a reverse migration requires a separate deployment decision and procedure.
