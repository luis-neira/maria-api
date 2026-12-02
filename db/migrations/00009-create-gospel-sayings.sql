CREATE TABLE IF NOT EXISTS gospel_sayings (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  number integer NOT NULL UNIQUE CHECK (number BETWEEN 1 AND 3),
  text text NOT NULL CONSTRAINT gospel_sayings_text_not_empty CHECK (text <> ''),
  citation text NOT NULL CONSTRAINT gospel_sayings_citation_not_empty CHECK (citation <> '')
);

CREATE TABLE IF NOT EXISTS gospel_saying_questions (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  gospel_saying_id integer NOT NULL REFERENCES gospel_sayings (id) ON DELETE CASCADE,
  question_position integer NOT NULL CHECK (question_position >= 1),
  text text NOT NULL CONSTRAINT gospel_saying_questions_text_not_empty CHECK (text <> ''),
  UNIQUE (gospel_saying_id, question_position)
);
