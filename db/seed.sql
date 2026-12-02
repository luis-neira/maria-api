-- WARNING: re-seeding never deletes rows. Anything removed from this file stays in the database.

-- Source: USCCB, "A Brief Examination of Conscience Based on the Ten Commandments", © 2013
-- (Examination-of-Conscience-Ten-Commandments.pdf, kept outside this repo).
INSERT INTO commandments (number, text) VALUES
  (1,  'I am the LORD your God: you shall not have strange Gods before me'),
  (2,  'You shall not take the Name of the LORD your God in vain'),
  (3,  'Remember to keep holy the LORD''s Day'),
  (4,  'Honor your father and your mother'),
  (5,  'You shall not kill'),
  (6,  'You shall not commit adultery'),
  (7,  'You shall not steal'),
  (8,  'You shall not bear false witness against your neighbor'),
  (9,  'You shall not covet your neighbor''s spouse'),
  (10, 'You shall not covet your neighbor''s goods')
ON CONFLICT (number) DO UPDATE SET text = excluded.text;

-- Source: USCCB, "A Brief Examination of Conscience Based on the Ten Commandments", © 2013
-- (Examination-of-Conscience-Ten-Commandments.pdf, kept outside this repo).
-- The Third Commandment's first question leaves out the source's list of Holy Days on purpose.
INSERT INTO commandment_questions (commandment_id, question_position, text)
SELECT c.id, q.question_position, q.text
FROM (VALUES
  (1,  1, 'Have I treated people, events, or things as more important than God?'),
  (2,  1, 'Have my words, actively or passively, put down God, the Church, or people?'),
  (3,  1, 'Do I go to Mass every Sunday (or Saturday Vigil) and on Holy Days of Obligation?'),
  (3,  2, 'Do I avoid, when possible, work that impedes worship to God, joy for the LORD''s Day, and proper relaxation of mind and body?'),
  (3,  3, 'Do I look for ways to spend time with family or in service on Sunday?'),
  (4,  1, 'Do I show my parents due respect?'),
  (4,  2, 'Do I seek to maintain good communication with my parents where possible?'),
  (4,  3, 'Do I criticize them for lacking skills I think they should have?'),
  (5,  1, 'Have I harmed another through physical, verbal, or emotional means, including gossip or manipulation of any kind?'),
  (6,  1, 'Have I respected the physical and sexual dignity of others and of myself?'),
  (7,  1, 'Have I taken or wasted time or resources that belonged to another?'),
  (8,  1, 'Have I gossiped, told lies, or embellished stories at the expense of another?'),
  (9,  1, 'Have I honored my spouse with my full affection and exclusive love?'),
  (10, 1, 'Am I content with my own means and needs, or do I compare myself to others unnecessarily?')
) AS q (commandment_number, question_position, text)
JOIN commandments c ON c.number = q.commandment_number
ON CONFLICT (commandment_id, question_position) DO UPDATE SET text = excluded.text;

-- Source: Catechism of the Catholic Church, 2042–2043
-- (https://www.vatican.va/content/catechism/en/part_three/section_one/chapter_three/article_3/ii_the_precepts_of_the_church.html).
-- §2043's duty to provide for the material needs of the Church is left out on purpose: the CCC does not number it as a precept.
INSERT INTO church_precepts (number, text) VALUES
  (1,  'You shall attend Mass on Sundays and holy days of obligation.'),
  (2,  'You shall confess your sins at least once a year.'),
  (3,  'You shall humbly receive your Creator in Holy Communion at least during the Easter season.'),
  (4,  'You shall keep holy the holy days of obligation.'),
  (5,  'You shall observe the prescribed days of fasting and abstinence.')
ON CONFLICT (number) DO UPDATE SET text = excluded.text;

-- Wording written for this project in the style of the USCCB examination above, drawn from
-- Catechism of the Catholic Church, 2042–2043 (same URL as the Church precepts). Not a quotation.
-- Precept 1's first question overlaps the Third Commandment's first question on purpose.
INSERT INTO church_precept_questions (church_precept_id, question_position, text)
SELECT c.id, q.question_position, q.text
FROM (VALUES
  (1, 1, 'Have I missed Mass on a Sunday or Holy Day of Obligation without a serious reason?'),
  (1, 2, 'Do I take part in Sunday Mass as a member of the gathered community, honoring the day of the Lord''s Resurrection?'),
  (2, 1, 'Have I gone more than a year without confessing my sins?'),
  (2, 2, 'Do I go to Confession to prepare myself to receive Holy Communion?'),
  (2, 3, 'Do I see Confession as continuing the conversion begun in my Baptism?'),
  (3, 1, 'Have I failed to receive Holy Communion at least once during the Easter season?'),
  (4, 1, 'Have I treated a Holy Day of Obligation as an ordinary day?'),
  (4, 2, 'Do I honor the mysteries of the Lord, the Virgin Mary, and the saints when the Church celebrates their feasts?'),
  (5, 1, 'Have I failed, without a good reason, to keep the prescribed days of fasting and abstinence?'),
  (5, 2, 'Do I use fasting and abstinence to prepare for the Church''s feasts?'),
  (5, 3, 'Do I use fasting and abstinence to grow in mastery over my instincts and in freedom of heart?')
) AS q (church_precept_number, question_position, text)
JOIN church_precepts c ON c.number = q.church_precept_number
ON CONFLICT (church_precept_id, question_position) DO UPDATE SET text = excluded.text;

-- Source: Form for the Examination of Conscience, The Order of Penance.
-- Excerpts from the English translation of The Order of Penance © 2019, International Commission on English in the Liturgy Corporation. All rights reserved.
INSERT INTO preliminary_questions (question_position, text) VALUES
  (1, 'Do I come to the Sacrament of Penance with a sincere desire for purification, conversion, renewal of life, and deeper friendship with God, or do I consider it rather as a burden to be undertaken as seldom as possible?'),
  (2, 'Did I forget, or deliberately fail to mention any grave sins in previous confessions?'),
  (3, 'Have I performed the penance imposed on me? Have I made reparation for injuries committed? Have I put into practice the purpose of amendment of life, according to the Gospel?')
ON CONFLICT (question_position) DO UPDATE SET text = excluded.text;
