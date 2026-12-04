ALTER TABLE social_teaching_theme_questions RENAME TO social_teaching_questions;
ALTER TABLE social_teaching_questions RENAME CONSTRAINT social_teaching_theme_questions_pkey TO social_teaching_questions_pkey;
ALTER TABLE social_teaching_questions RENAME CONSTRAINT social_teaching_theme_questions_position_key TO social_teaching_questions_position_key;
ALTER SEQUENCE social_teaching_theme_questions_id_seq RENAME TO social_teaching_questions_id_seq;

-- PostgreSQL 18 stores NOT NULL constraints in pg_constraint.
DO $$
DECLARE
  item record;
BEGIN
  FOR item IN
    SELECT conname, replace(conname, 'social_teaching_theme_questions_', 'social_teaching_questions_') AS new_name
    FROM pg_constraint
    WHERE conrelid = 'social_teaching_questions'::regclass
      AND contype = 'n'
      AND conname LIKE 'social_teaching_theme_questions_%'
  LOOP
    EXECUTE format('ALTER TABLE social_teaching_questions RENAME CONSTRAINT %I TO %I', item.conname, item.new_name);
  END LOOP;
END $$;
