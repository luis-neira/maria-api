ALTER TABLE commandment_questions ADD COLUMN commandment_number integer;

UPDATE commandment_questions q
SET commandment_number = c.number
FROM commandments c
WHERE c.id = q.commandment_id;

ALTER TABLE commandment_questions ALTER COLUMN commandment_number SET NOT NULL;

-- Dropping the column also drops its foreign key and the unique key that included it.
ALTER TABLE commandment_questions DROP COLUMN commandment_id;

-- Dropping the column also drops its primary key and sequence.
ALTER TABLE commandments DROP COLUMN id;
ALTER TABLE commandments DROP CONSTRAINT commandments_number_key;
ALTER TABLE commandments ADD CONSTRAINT commandments_pkey PRIMARY KEY (number);

ALTER TABLE commandment_questions
  ADD CONSTRAINT commandment_fkey
  FOREIGN KEY (commandment_number) REFERENCES commandments (number) ON DELETE CASCADE;

ALTER TABLE commandment_questions
  ADD CONSTRAINT commandment_questions_order_key UNIQUE (commandment_number, display_order);
