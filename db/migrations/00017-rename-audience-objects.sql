ALTER TABLE audience_groups RENAME TO audience_categories;
ALTER TABLE audience_categories RENAME CONSTRAINT audience_groups_pkey TO audience_categories_pkey;
ALTER TABLE audience_categories RENAME CONSTRAINT audience_groups_key_check TO category_key_check;
ALTER TABLE audience_categories RENAME CONSTRAINT audience_groups_title_check TO category_title_check;

ALTER TABLE audiences RENAME COLUMN group_key TO audience_category_key;
ALTER TABLE audiences RENAME CONSTRAINT audiences_group_key_fkey TO audience_category_fkey;

ALTER TABLE audience_examination_questions RENAME TO audience_examination_responsibility_questions;
ALTER TABLE audience_examination_responsibility_questions RENAME COLUMN responsibility_id TO audience_examination_responsibility_id;
ALTER TABLE audience_examination_responsibility_questions RENAME CONSTRAINT audience_examination_questions_pkey TO audience_responsibility_questions_pkey;
ALTER TABLE audience_examination_responsibility_questions RENAME CONSTRAINT audience_examination_question_responsibility_id_question_po_key TO audience_responsibility_questions_position_key;
ALTER TABLE audience_examination_responsibility_questions RENAME CONSTRAINT audience_examination_questions_responsibility_id_fkey TO responsibility_fkey;
ALTER TABLE audience_examination_responsibility_questions RENAME CONSTRAINT audience_examination_questions_question_position_check TO question_position_check;
ALTER TABLE audience_examination_responsibility_questions RENAME CONSTRAINT audience_examination_questions_text_check TO question_text_check;
ALTER SEQUENCE audience_examination_questions_id_seq RENAME TO audience_responsibility_questions_id_seq;

-- PostgreSQL 18 records NOT NULL constraints in pg_constraint; older versions do not.
DO $$
DECLARE
  item record;
BEGIN
  FOR item IN
    SELECT c.conrelid::regclass AS table_name, c.conname, a.attname
    FROM pg_constraint c
    JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
    WHERE c.contype = 'n'
      AND ((c.conrelid = 'audience_categories'::regclass AND c.conname LIKE 'audience_groups%')
        OR (c.conrelid = 'audiences'::regclass AND c.conname = 'audiences_group_key_not_null')
        OR (c.conrelid = 'audience_examination_responsibility_questions'::regclass AND c.conname LIKE 'audience_examination_questions%'))
  LOOP
    EXECUTE format('ALTER TABLE %s RENAME CONSTRAINT %I TO %I', item.table_name, item.conname, item.attname || '_not_null');
  END LOOP;
END;
$$;
