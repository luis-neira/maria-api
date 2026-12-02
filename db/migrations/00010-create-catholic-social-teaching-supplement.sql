CREATE TABLE IF NOT EXISTS catholic_social_teaching_themes (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  position integer NOT NULL UNIQUE CHECK (position BETWEEN 1 AND 7),
  title text NOT NULL CONSTRAINT catholic_social_teaching_themes_title_not_empty CHECK (title <> '')
);

CREATE TABLE IF NOT EXISTS catholic_social_teaching_questions (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  theme_id integer NOT NULL REFERENCES catholic_social_teaching_themes (id) ON DELETE CASCADE,
  question_position integer NOT NULL CHECK (question_position >= 1),
  text text NOT NULL CONSTRAINT catholic_social_teaching_questions_text_not_empty CHECK (text <> ''),
  UNIQUE (theme_id, question_position)
);
