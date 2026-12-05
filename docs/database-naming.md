# Database naming

These conventions apply to database objects added or renamed by contributors and coding agents. Existing names can be brought into line through planned migrations.

## Tables

Name each entity in the singular using the domain terms in `GLOSSARY.md`. Name its table with a plural entity name in lowercase `snake_case`. Include the parent or context when it identifies what the entity belongs to.

| Entity                                     | Table                              |
| ------------------------------------------ | ---------------------------------- |
| Commandment                                | `commandments`                     |
| Commandment Examination question           | `commandment_questions`            |
| Order of Penance Gospel saying             | `order_of_penance_gospel_sayings`  |
| Order of Penance Prep question             | `order_of_penance_prep_questions`  |
| Order of Penance Examination question      | `order_of_penance_questions`       |
| Social Teaching theme                      | `social_teaching_themes`           |
| Social Teaching theme Examination question | `social_teaching_questions`        |
| State of life examination Duty             | `state_of_life_examination_duties` |

The application is Catholic, so omit `catholic` from Social Teaching table names.

## Editorial ordering

Name a column used for editorial display order `display_order`. Keep domain-defined identifiers such as Commandment numbers separate.

## Foreign key columns

Name a foreign key column after the full singular name of the referenced table followed by the referenced key, such as `social_teaching_theme_id`, `state_of_life_category_key`, or `state_of_life_examination_duty_id`.

## Constraints, indexes, and sequences

Use lowercase snake case and full words for constraint names:

| Constraint     | Pattern                 | Example                                         |
| -------------- | ----------------------- | ----------------------------------------------- |
| Primary key    | `<table>_pkey`          | `order_of_penance_questions_pkey`               |
| Foreign key    | `<relationship>_fkey`   | `duty_fkey`                                     |
| Unique         | `<table>_<purpose>_key` | `state_of_life_examination_questions_order_key` |
| Check          | `<column>_<rule>`       | `display_order_positive`, `text_not_empty`      |
| Named not-null | `<column>_not_null`     | `display_order_not_null`                        |

Choose a purpose or rule that describes the actual definition. Constraint names must be unique within their table. Primary and unique constraints have backing indexes, so their names must also be unique among all relations in the schema. Index and sequence names must be unique within their schema. Keep identifiers within PostgreSQL's default 63-byte limit without truncation; choose clear purpose words when needed. PostgreSQL versions before 18 do not expose not-null constraints as named entries in `pg_constraint`.

Name a sequence for its table and column using `<table>_<column>_seq`, such as `order_of_penance_questions_id_seq`. Use full words and keep the name within the identifier limit.

Constraint names can appear in database errors and external operational tooling. Check those consumers and the target database catalog before deploying a rename.
