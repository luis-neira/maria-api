ALTER TABLE catholic_social_teaching_themes RENAME TO social_teaching_themes;
ALTER TABLE catholic_social_teaching_questions RENAME TO social_teaching_theme_questions;
ALTER TABLE social_teaching_theme_questions RENAME COLUMN theme_id TO social_teaching_theme_id;

ALTER TABLE social_teaching_themes RENAME CONSTRAINT catholic_social_teaching_themes_pkey TO social_teaching_themes_pkey;
ALTER TABLE social_teaching_themes RENAME CONSTRAINT catholic_social_teaching_themes_title_not_empty TO title_not_empty;
ALTER TABLE social_teaching_themes RENAME CONSTRAINT catholic_social_teaching_themes_order_positive TO order_positive;
ALTER TABLE social_teaching_themes RENAME CONSTRAINT catholic_social_teaching_themes_order_unique TO social_teaching_themes_order_key;
ALTER INDEX catholic_social_teaching_themes_title_unique RENAME TO social_teaching_themes_title_key;
ALTER SEQUENCE catholic_social_teaching_themes_id_seq RENAME TO social_teaching_themes_id_seq;

ALTER TABLE social_teaching_theme_questions RENAME CONSTRAINT catholic_social_teaching_questions_pkey TO social_teaching_theme_questions_pkey;
ALTER TABLE social_teaching_theme_questions RENAME CONSTRAINT catholic_social_teaching_questions_theme_id_fkey TO social_teaching_theme_fkey;
ALTER TABLE social_teaching_theme_questions RENAME CONSTRAINT catholic_social_teaching_questions_question_position_check TO question_position_positive;
ALTER TABLE social_teaching_theme_questions RENAME CONSTRAINT catholic_social_teaching_questions_text_not_empty TO text_not_empty;
ALTER TABLE social_teaching_theme_questions RENAME CONSTRAINT catholic_social_teaching_questio_theme_id_question_position_key TO social_teaching_theme_questions_position_key;
ALTER SEQUENCE catholic_social_teaching_questions_id_seq RENAME TO social_teaching_theme_questions_id_seq;

-- PostgreSQL 18 records NOT NULL constraints in pg_constraint; older versions do not.
DO $$
DECLARE
  item record;
BEGIN
  FOR item IN
    SELECT c.conrelid::regclass AS table_name, c.conname,
      CASE c.conrelid::regclass::text
        WHEN 'social_teaching_themes' THEN replace(c.conname, 'catholic_social_teaching_themes_', 'social_teaching_themes_')
        ELSE replace(replace(c.conname, 'catholic_social_teaching_questions_', 'social_teaching_theme_questions_'), 'theme_id_not_null', 'social_teaching_theme_id_not_null')
      END AS new_name
    FROM pg_constraint c
    WHERE c.conrelid IN ('social_teaching_themes'::regclass, 'social_teaching_theme_questions'::regclass)
      AND c.contype = 'n'
      AND c.conname LIKE 'catholic_social_teaching_%'
  LOOP
    EXECUTE format('ALTER TABLE %s RENAME CONSTRAINT %I TO %I', item.table_name, item.conname, item.new_name);
  END LOOP;
END $$;
