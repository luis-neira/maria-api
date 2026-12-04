# Database naming

These conventions apply to database objects added or renamed by contributors and coding agents. Existing names can be brought into line through planned migrations.

## Tables

Name each entity in the singular using the domain terms in `GLOSSARY.md`. Name its table with a plural entity name in lowercase `snake_case`. Include the parent or context when it identifies what the entity belongs to.

| Entity                                     | Table                                   |
| ------------------------------------------ | --------------------------------------- |
| Commandment                                | `commandments`                          |
| Commandment Examination question           | `commandment_questions`                 |
| Order of Penance Gospel saying             | `order_of_penance_gospel_sayings`       |
| Order of Penance Prep question             | `order_of_penance_prep_questions`       |
| Order of Penance Examination question      | `order_of_penance_questions`            |
| Social Teaching theme                      | `social_teaching_themes`                |
| Social Teaching theme Examination question | `social_teaching_theme_questions`       |
| Audience examination Responsibility        | `audience_examination_responsibilities` |

The application is Catholic, so omit `catholic` from Social Teaching table names.

## Editorial ordering

Name a column used for editorial display order `display_order`. Keep domain-defined identifiers such as Commandment numbers separate.

## Foreign key columns

Name a foreign key column after the full singular name of the referenced table followed by the referenced key, such as `social_teaching_theme_id`, `audience_category_key`, or `audience_examination_responsibility_id`.

## Constraints, indexes, and sequences

Use short, descriptive names for constraints, such as `responsibility_fkey`. Constraint names must be unique within their table. Index and sequence names must be unique within their schema; add a table-specific prefix when needed. Keep names within PostgreSQL's default 63-byte identifier limit rather than relying on automatic truncation.
