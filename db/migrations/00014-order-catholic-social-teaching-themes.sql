ALTER TABLE catholic_social_teaching_themes ADD COLUMN "order" integer;

WITH ranked AS (
  SELECT id, CASE title
    WHEN 'Life and Dignity of the Human Person' THEN 1
    WHEN 'Call to Family, Community, and Participation' THEN 2
    WHEN 'Rights and Responsibilities' THEN 3
    WHEN 'Option for the Poor and Vulnerable' THEN 4
    WHEN 'The Dignity of Work and the Rights of Workers' THEN 5
    WHEN 'Solidarity' THEN 6
    WHEN 'Care for God’s Creation' THEN 7
    ELSE 7 + row_number() OVER (PARTITION BY title IN (
      'Life and Dignity of the Human Person', 'Call to Family, Community, and Participation',
      'Rights and Responsibilities', 'Option for the Poor and Vulnerable',
      'The Dignity of Work and the Rights of Workers', 'Solidarity', 'Care for God’s Creation'
    ) ORDER BY id) END AS theme_order
  FROM catholic_social_teaching_themes
)
UPDATE catholic_social_teaching_themes t SET "order" = ranked.theme_order
FROM ranked WHERE t.id = ranked.id;

ALTER TABLE catholic_social_teaching_themes ALTER COLUMN "order" SET NOT NULL;
ALTER TABLE catholic_social_teaching_themes ADD CONSTRAINT catholic_social_teaching_themes_order_positive CHECK ("order" >= 1);
ALTER TABLE catholic_social_teaching_themes ADD CONSTRAINT catholic_social_teaching_themes_order_unique UNIQUE ("order");
