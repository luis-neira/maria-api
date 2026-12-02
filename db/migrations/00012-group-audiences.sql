CREATE TABLE audience_groups (
  key text PRIMARY KEY CHECK (key <> ''),
  title text NOT NULL CHECK (title <> '')
);

CREATE TABLE audiences (
  key text PRIMARY KEY CHECK (key <> ''),
  group_key text NOT NULL REFERENCES audience_groups (key),
  title text NOT NULL CHECK (title <> '')
);

INSERT INTO audience_groups (key, title) VALUES
  ('lay-state', 'Lay state'),
  ('clerical-state', 'Clerical state'),
  ('consecrated-life', 'Consecrated life');

INSERT INTO audiences (key, group_key, title) VALUES
  ('single', 'lay-state', 'Single'),
  ('married', 'lay-state', 'Married'),
  ('widowed', 'lay-state', 'Widowed'),
  ('bishop', 'clerical-state', 'Bishop'),
  ('priest', 'clerical-state', 'Priest'),
  ('deacon', 'clerical-state', 'Deacon'),
  ('religious', 'consecrated-life', 'Religious'),
  ('consecrated-virgin', 'consecrated-life', 'Consecrated virgin');

LOCK TABLE audience_examinations IN ACCESS EXCLUSIVE MODE;

DO $$
DECLARE
  unmapped_keys text;
BEGIN
  SELECT string_agg(quote_literal(e.audience_key), ', ' ORDER BY e.audience_key)
    INTO unmapped_keys
  FROM audience_examinations e
  LEFT JOIN audiences a ON a.key = e.audience_key
  WHERE a.key IS NULL;

  IF unmapped_keys IS NOT NULL THEN
    RAISE EXCEPTION 'Unmapped audience keys: %', unmapped_keys;
  END IF;
END;
$$;

ALTER TABLE audience_examinations
  ADD CONSTRAINT audience_examinations_audience_key_fkey
  FOREIGN KEY (audience_key) REFERENCES audiences (key);
