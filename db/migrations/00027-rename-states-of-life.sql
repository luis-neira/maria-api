ALTER TABLE audience_categories RENAME TO state_of_life_categories;
ALTER TABLE audiences RENAME TO states_of_life;
ALTER TABLE audience_examinations RENAME TO state_of_life_examinations;
ALTER TABLE audience_examination_duties RENAME TO state_of_life_examination_duties;
ALTER TABLE audience_examination_questions RENAME TO state_of_life_examination_questions;

ALTER TABLE states_of_life RENAME COLUMN audience_category_key TO state_of_life_category_key;
ALTER TABLE state_of_life_examinations RENAME COLUMN audience_key TO state_of_life_key;
ALTER TABLE state_of_life_examination_duties RENAME COLUMN audience_examination_id TO state_of_life_examination_id;
ALTER TABLE state_of_life_examination_questions RENAME COLUMN audience_examination_duty_id TO state_of_life_examination_duty_id;

ALTER TABLE state_of_life_categories RENAME CONSTRAINT audience_categories_pkey TO state_of_life_categories_pkey;
ALTER TABLE states_of_life RENAME CONSTRAINT audiences_pkey TO states_of_life_pkey;
ALTER TABLE states_of_life RENAME CONSTRAINT audience_category_fkey TO state_of_life_category_fkey;
ALTER TABLE state_of_life_examinations RENAME CONSTRAINT audience_examinations_pkey TO state_of_life_examinations_pkey;
ALTER TABLE state_of_life_examinations RENAME CONSTRAINT audience_examinations_audience_key_key TO state_of_life_examinations_state_of_life_key_key;
ALTER TABLE state_of_life_examinations RENAME CONSTRAINT audience_key_not_empty TO state_of_life_key_not_empty;
ALTER TABLE state_of_life_examinations RENAME CONSTRAINT audience_fkey TO state_of_life_fkey;
ALTER TABLE state_of_life_examination_duties RENAME CONSTRAINT audience_examination_duties_pkey TO state_of_life_examination_duties_pkey;
ALTER TABLE state_of_life_examination_duties RENAME CONSTRAINT audience_examination_duties_order_key TO state_of_life_examination_duties_order_key;
ALTER TABLE state_of_life_examination_questions RENAME CONSTRAINT audience_examination_questions_pkey TO state_of_life_examination_questions_pkey;
ALTER TABLE state_of_life_examination_questions RENAME CONSTRAINT audience_examination_questions_order_key TO state_of_life_examination_questions_order_key;

ALTER SEQUENCE audience_examinations_id_seq RENAME TO state_of_life_examinations_id_seq;
ALTER SEQUENCE audience_examination_duties_id_seq RENAME TO state_of_life_examination_duties_id_seq;
ALTER SEQUENCE audience_examination_questions_id_seq RENAME TO state_of_life_examination_questions_id_seq;

-- PostgreSQL 18 exposes named NOT NULL constraints in pg_constraint.
DO $$
DECLARE item record;
BEGIN
  FOR item IN
    SELECT c.conrelid::regclass AS table_name, c.conname, a.attname || '_not_null' AS new_name
    FROM pg_constraint c
    JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
    WHERE c.contype = 'n'
      AND c.conrelid IN ('states_of_life'::regclass, 'state_of_life_examinations'::regclass,
        'state_of_life_examination_duties'::regclass, 'state_of_life_examination_questions'::regclass)
      AND c.conname <> a.attname || '_not_null'
  LOOP
    EXECUTE format('ALTER TABLE %s RENAME CONSTRAINT %I TO %I', item.table_name, item.conname, item.new_name);
  END LOOP;
END $$;
