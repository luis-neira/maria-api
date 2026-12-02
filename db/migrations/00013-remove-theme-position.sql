CREATE UNIQUE INDEX IF NOT EXISTS catholic_social_teaching_themes_title_unique
  ON catholic_social_teaching_themes (title);

ALTER TABLE catholic_social_teaching_themes DROP COLUMN IF EXISTS position;
