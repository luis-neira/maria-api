-- WARNING: re-seeding never deletes rows. Anything removed from this file stays in the database.

-- Source: USCCB, "A Brief Examination of Conscience Based on the Ten Commandments", © 2013
-- (Examination-of-Conscience-Ten-Commandments.pdf, kept outside this repo).
INSERT INTO commandments (number, text) VALUES
  (1,  'I am the LORD thy God: thou shalt not have strange Gods before me'),
  (2,  'Thou shalt not take the Name of the LORD thy God in vain'),
  (3,  'Remember thou keep holy the Sabbath-Day'),
  (4,  'Honor thy father and thy mother'),
  (5,  'Thou shalt not kill'),
  (6,  'Thou shalt not commit adultery'),
  (7,  'Thou shalt not steal'),
  (8,  'Thou shalt not bear false witness against thy neighbor'),
  (9,  'Thou shalt not covet thy neighbor''s wife'),
  (10, 'Thou shalt not covet thy neighbor''s goods')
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

INSERT INTO church_precepts (number, text) VALUES
  (1,  'To hear Mass on Sundays, and Holy Days of Obligation'),
  (2,  'To confess one''s sins at least once a year'),
  (3,  'To receive the Holy Eucharist during the Easter time'),
  (4,  'To fast and abstain on the days appointed'),
  (5,  'To provide for the needs of the Church')
ON CONFLICT (number) DO UPDATE SET text = excluded.text;

INSERT INTO church_precept_questions (church_precept_id, question_position, text)
SELECT c.id, q.question_position, q.text
FROM (VALUES
  (1,  1, 'Have I neglected, without good reason, to hear Mass on Sundays and Holy Days of Obligation and to keep those days holy by avoiding all servile work?'),
  (2,  1, 'Have I omitted to confess my mortal sins at least once this year?'),
  (3,  1, 'Have I omitted to make my Easter-duty? (That is, to receive Holy Communion worthily during Eastertide - that is, on either Easter Sunday, Ascension Thursday, or some day between those two feasts)'),
  (4,  1, 'Have I failed to fast or abstain, without sufficient reason, on those days commanded to be so observed by the Church?'),
  (5,  1, 'Have I refused to contribute to the support of my Pastor, according to my means?'),
  (5,  2, 'Have I gone to Mass Sunday after Sunday, without giving anything to the collections?')
) AS q (church_precept_number, question_position, text)
JOIN church_precepts c ON c.number = q.church_precept_number
ON CONFLICT (church_precept_id, question_position) DO UPDATE SET text = excluded.text;
