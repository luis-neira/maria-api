-- Constraint renames also rename the indexes owned by primary and unique keys.
DO $$
DECLARE item record;
BEGIN
  FOR item IN SELECT * FROM (VALUES
    ('audience_categories', 'category_key_check', 'key_not_empty'),
    ('audience_categories', 'category_title_check', 'title_not_empty'),
    ('audience_examination_duties', 'audience_examination_duties_examination_fkey', 'examination_fkey'),
    ('audience_examination_duties', 'duty_order_check', 'display_order_positive'),
    ('audience_examination_duties', 'duty_title_check', 'title_not_empty'),
    ('audience_examination_questions', 'question_position_check', 'display_order_positive'),
    ('audience_examination_questions', 'question_text_check', 'text_not_empty'),
    ('audience_examinations', 'audience_examinations_audience_key_check', 'audience_key_not_empty'),
    ('audience_examinations', 'audience_examinations_audience_key_fkey', 'audience_fkey'),
    ('audience_examinations', 'audience_examinations_title_check', 'title_not_empty'),
    ('audiences', 'audiences_key_check', 'key_not_empty'),
    ('audiences', 'audiences_title_check', 'title_not_empty'),
    ('church_precept_questions', 'church_precept_questions_church_precept_number_fkey', 'church_precept_fkey'),
    ('church_precept_questions', 'church_precept_questions_church_precept_number_question_pos_key', 'church_precept_questions_order_key'),
    ('church_precept_questions', 'church_precept_questions_question_position_check', 'display_order_positive'),
    ('church_precept_questions', 'church_precept_questions_text_not_empty', 'text_not_empty'),
    ('church_precepts', 'church_precepts_number_check', 'number_in_range'),
    ('church_precepts', 'church_precepts_text_not_empty', 'text_not_empty'),
    ('commandment_questions', 'commandment_questions_commandment_id_fkey', 'commandment_fkey'),
    ('commandment_questions', 'commandment_questions_commandment_id_question_position_key', 'commandment_questions_order_key'),
    ('commandment_questions', 'commandment_questions_question_position_check', 'display_order_positive'),
    ('commandment_questions', 'commandment_questions_text_not_empty', 'text_not_empty'),
    ('commandments', 'commandments_number_check', 'number_in_range'),
    ('commandments', 'commandments_text_not_empty', 'text_not_empty'),
    ('order_of_penance_gospel_sayings', 'number_check', 'number_in_range'),
    ('order_of_penance_gospel_sayings', 'oop_gospel_sayings_number_key', 'order_of_penance_gospel_sayings_number_key'),
    ('order_of_penance_gospel_sayings', 'oop_gospel_sayings_pkey', 'order_of_penance_gospel_sayings_pkey'),
    ('order_of_penance_prep_questions', 'oop_prep_questions_pkey', 'order_of_penance_prep_questions_pkey'),
    ('order_of_penance_prep_questions', 'oop_prep_questions_position_key', 'order_of_penance_prep_questions_order_key'),
    ('order_of_penance_prep_questions', 'position_check', 'display_order_positive'),
    ('order_of_penance_questions', 'oop_questions_pkey', 'order_of_penance_questions_pkey'),
    ('order_of_penance_questions', 'oop_questions_position_key', 'order_of_penance_questions_order_key'),
    ('order_of_penance_questions', 'position_check', 'display_order_positive'),
    ('social_teaching_questions', 'question_position_positive', 'display_order_positive'),
    ('social_teaching_questions', 'social_teaching_questions_position_key', 'social_teaching_questions_order_key'),
    ('social_teaching_themes', 'order_positive', 'display_order_positive')
  ) AS renames(table_name, old_name, new_name)
  LOOP
    EXECUTE format('ALTER TABLE %I RENAME CONSTRAINT %I TO %I', item.table_name, item.old_name, item.new_name);
  END LOOP;

  -- PostgreSQL 18 exposes NOT NULL constraints here; older versions expose none.
  FOR item IN
    SELECT c.conrelid::regclass AS table_name, c.conname, a.attname || '_not_null' AS new_name
    FROM pg_constraint c
    JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
    WHERE c.conrelid IN ('audience_categories'::regclass, 'audience_examination_duties'::regclass,
      'audience_examination_questions'::regclass, 'audience_examinations'::regclass,
      'audiences'::regclass, 'church_precept_questions'::regclass, 'church_precepts'::regclass,
      'commandment_questions'::regclass, 'commandments'::regclass,
      'order_of_penance_gospel_sayings'::regclass, 'order_of_penance_prep_questions'::regclass,
      'order_of_penance_questions'::regclass, 'social_teaching_questions'::regclass,
      'social_teaching_themes'::regclass) AND c.contype = 'n'
      AND c.conname <> a.attname || '_not_null'
  LOOP
    EXECUTE format('ALTER TABLE %s RENAME CONSTRAINT %I TO %I', item.table_name, item.conname, item.new_name);
  END LOOP;
END $$;
