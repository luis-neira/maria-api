ALTER TABLE audience_examination_responsibilities RENAME TO audience_examination_duties;
ALTER TABLE audience_examination_duties RENAME CONSTRAINT audience_examination_responsibilities_pkey TO audience_examination_duties_pkey;
ALTER TABLE audience_examination_duties RENAME CONSTRAINT audience_examination_responsibilit_audience_examination_id_fkey TO audience_examination_duties_examination_fkey;
ALTER TABLE audience_examination_duties RENAME CONSTRAINT audience_examination_responsi_audience_examination_id_posit_key TO audience_examination_duties_order_key;
ALTER TABLE audience_examination_duties RENAME CONSTRAINT audience_examination_responsibilities_position_check TO duty_order_check;
ALTER TABLE audience_examination_duties RENAME CONSTRAINT audience_examination_responsibilities_title_check TO duty_title_check;
ALTER SEQUENCE audience_examination_responsibilities_id_seq RENAME TO audience_examination_duties_id_seq;

ALTER TABLE audience_examination_responsibility_questions RENAME TO audience_examination_questions;
ALTER TABLE audience_examination_questions RENAME COLUMN audience_examination_responsibility_id TO audience_examination_duty_id;
ALTER TABLE audience_examination_questions RENAME CONSTRAINT audience_responsibility_questions_pkey TO audience_examination_questions_pkey;
ALTER TABLE audience_examination_questions RENAME CONSTRAINT audience_responsibility_questions_position_key TO audience_examination_questions_order_key;
ALTER TABLE audience_examination_questions RENAME CONSTRAINT responsibility_fkey TO duty_fkey;
ALTER SEQUENCE audience_responsibility_questions_id_seq RENAME TO audience_examination_questions_id_seq;

DO $$
DECLARE item record;
BEGIN
  FOR item IN SELECT c.conrelid::regclass AS table_name, c.conname, a.attname
    FROM pg_constraint c JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
    WHERE c.contype = 'n' AND c.conrelid IN ('audience_examination_duties'::regclass, 'audience_examination_questions'::regclass)
      AND (c.conname LIKE '%responsibilit%' OR c.conname LIKE '%responsibility%')
  LOOP
    EXECUTE format('ALTER TABLE %s RENAME CONSTRAINT %I TO %I', item.table_name, item.conname, item.attname || '_not_null');
  END LOOP;
END;
$$;
