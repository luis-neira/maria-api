ALTER TABLE church_precepts RENAME COLUMN number TO display_order;
ALTER TABLE church_precepts DROP CONSTRAINT number_in_range;
ALTER TABLE church_precepts ADD CONSTRAINT display_order_positive CHECK (display_order >= 1);
ALTER TABLE church_precepts RENAME CONSTRAINT church_precepts_number_key TO church_precepts_order_key;

ALTER TABLE church_precept_questions ADD COLUMN church_precept_id integer;

UPDATE church_precept_questions q
SET church_precept_id = c.id
FROM church_precepts c
WHERE c.display_order = q.church_precept_number;

ALTER TABLE church_precept_questions ALTER COLUMN church_precept_id SET NOT NULL;

-- Dropping the column also drops its foreign key and the unique key that included it.
ALTER TABLE church_precept_questions DROP COLUMN church_precept_number;

ALTER TABLE church_precept_questions
  ADD CONSTRAINT church_precept_fkey
  FOREIGN KEY (church_precept_id) REFERENCES church_precepts (id) ON DELETE CASCADE;

ALTER TABLE church_precept_questions
  ADD CONSTRAINT church_precept_questions_order_key UNIQUE (church_precept_id, display_order);
