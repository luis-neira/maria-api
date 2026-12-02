CREATE TABLE IF NOT EXISTS audience_examinations (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  audience_key text NOT NULL UNIQUE CHECK (audience_key <> ''),
  title text NOT NULL CHECK (title <> '')
);

CREATE TABLE IF NOT EXISTS audience_examination_responsibilities (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  audience_examination_id integer NOT NULL REFERENCES audience_examinations (id) ON DELETE CASCADE,
  position integer NOT NULL CHECK (position >= 1),
  title text NOT NULL CHECK (title <> ''),
  UNIQUE (audience_examination_id, position)
);

CREATE TABLE IF NOT EXISTS audience_examination_questions (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  responsibility_id integer NOT NULL REFERENCES audience_examination_responsibilities (id) ON DELETE CASCADE,
  question_position integer NOT NULL CHECK (question_position >= 1),
  text text NOT NULL CHECK (text <> ''),
  UNIQUE (responsibility_id, question_position)
);
