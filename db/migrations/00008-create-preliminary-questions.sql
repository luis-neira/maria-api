CREATE TABLE IF NOT EXISTS preliminary_questions (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  question_position integer NOT NULL UNIQUE CHECK (question_position >= 1),
  text text NOT NULL CONSTRAINT preliminary_questions_text_not_empty CHECK (text <> '')
);
