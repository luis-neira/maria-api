ALTER TABLE preliminary_questions RENAME TO order_of_penance_preliminary_questions;
ALTER TABLE gospel_sayings RENAME TO order_of_penance_gospel_sayings;
ALTER TABLE gospel_saying_questions RENAME TO order_of_penance_gospel_saying_questions;
ALTER TABLE order_of_penance_gospel_saying_questions RENAME COLUMN gospel_saying_id TO order_of_penance_gospel_saying_id;

ALTER TABLE order_of_penance_preliminary_questions RENAME CONSTRAINT preliminary_questions_pkey TO oop_preliminary_questions_pkey;
ALTER TABLE order_of_penance_preliminary_questions RENAME CONSTRAINT preliminary_questions_question_position_key TO oop_preliminary_questions_position_key;
ALTER TABLE order_of_penance_preliminary_questions RENAME CONSTRAINT preliminary_questions_question_position_check TO position_check;
ALTER TABLE order_of_penance_preliminary_questions RENAME CONSTRAINT preliminary_questions_text_not_empty TO text_not_empty;

ALTER TABLE order_of_penance_gospel_sayings RENAME CONSTRAINT gospel_sayings_pkey TO oop_gospel_sayings_pkey;
ALTER TABLE order_of_penance_gospel_sayings RENAME CONSTRAINT gospel_sayings_number_key TO oop_gospel_sayings_number_key;
ALTER TABLE order_of_penance_gospel_sayings RENAME CONSTRAINT gospel_sayings_number_check TO number_check;
ALTER TABLE order_of_penance_gospel_sayings RENAME CONSTRAINT gospel_sayings_text_not_empty TO text_not_empty;
ALTER TABLE order_of_penance_gospel_sayings RENAME CONSTRAINT gospel_sayings_citation_not_empty TO citation_not_empty;

ALTER TABLE order_of_penance_gospel_saying_questions RENAME CONSTRAINT gospel_saying_questions_pkey TO oop_gospel_saying_questions_pkey;
ALTER TABLE order_of_penance_gospel_saying_questions RENAME CONSTRAINT gospel_saying_questions_gospel_saying_id_question_position_key TO oop_gospel_saying_questions_position_key;
ALTER TABLE order_of_penance_gospel_saying_questions RENAME CONSTRAINT gospel_saying_questions_gospel_saying_id_fkey TO gospel_saying_fkey;
ALTER TABLE order_of_penance_gospel_saying_questions RENAME CONSTRAINT gospel_saying_questions_question_position_check TO position_check;
ALTER TABLE order_of_penance_gospel_saying_questions RENAME CONSTRAINT gospel_saying_questions_text_not_empty TO text_not_empty;

ALTER SEQUENCE preliminary_questions_id_seq RENAME TO oop_preliminary_questions_id_seq;
ALTER SEQUENCE gospel_sayings_id_seq RENAME TO oop_gospel_sayings_id_seq;
ALTER SEQUENCE gospel_saying_questions_id_seq RENAME TO oop_gospel_saying_questions_id_seq;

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
      AND ((c.conrelid = 'order_of_penance_preliminary_questions'::regclass AND c.conname LIKE 'preliminary_questions_%')
        OR (c.conrelid = 'order_of_penance_gospel_sayings'::regclass AND c.conname LIKE 'gospel_sayings_%')
        OR (c.conrelid = 'order_of_penance_gospel_saying_questions'::regclass AND c.conname LIKE 'gospel_saying_questions_%'))
  LOOP
    EXECUTE format('ALTER TABLE %s RENAME CONSTRAINT %I TO %I', item.table_name, item.conname, item.attname || '_not_null');
  END LOOP;
END;
$$;
