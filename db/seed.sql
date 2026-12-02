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
-- This source and copyright notice also apply to the Gospel sayings and their questions below.
INSERT INTO preliminary_questions (question_position, text) VALUES
  (1, 'Do I come to the Sacrament of Penance with a sincere desire for purification, conversion, renewal of life, and deeper friendship with God, or do I consider it rather as a burden to be undertaken as seldom as possible?'),
  (2, 'Did I forget, or deliberately fail to mention any grave sins in previous confessions?'),
  (3, 'Have I performed the penance imposed on me? Have I made reparation for injuries committed? Have I put into practice the purpose of amendment of life, according to the Gospel?')
ON CONFLICT (question_position) DO UPDATE SET text = excluded.text;

INSERT INTO gospel_sayings (number, text, citation) VALUES
  (1, 'You shall love the Lord your God with all your heart', 'Mt 22:37'),
  (2, 'This is my commandment, that you love one another as I have loved you', 'Jn 15:12'),
  (3, 'Whoever has my commandments and observes them is the one who loves me', 'Jn 14:21')
ON CONFLICT (number) DO UPDATE SET text = excluded.text, citation = excluded.citation;

INSERT INTO gospel_saying_questions (gospel_saying_id, question_position, text)
SELECT s.id, q.question_position, q.text
FROM (VALUES
  (1, 1, 'Is my heart directed to God, so that I truly love him above all things by the faithful keeping of his commandments, as a son loves his father, or am I more concerned with worldly matters? Do I have a right intention in what I do?'),
  (1, 2, 'Do I have firm faith in God, who has spoken to us through his Son? Have I adhered firmly to the teaching of the Church? Have I taken care to be instructed in the Christian faith, listening to the word of God, participating in catechesis, avoiding things harmful to the faith? Have I always professed my faith in God and the Church boldly, without fear? Have I been willing to be known as a Christian in my private and public life?'),
  (1, 3, 'Have I said my morning and evening prayers, or not? Is my prayer a true conversation with God, in mind and heart, or merely an exterior observance? Have I offered my God my difficulties, my joys, and my sorrows? Do I turn to him in temptations?'),
  (1, 4, 'Do I have reverence and love for God''s name, or have I offended God by blasphemy, by swearing falsely, or by taking his name in vain? Have I been irreverent to the Blessed Virgin Mary or to the Saints?'),
  (1, 5, 'Do I keep the Lord''s Day and the feasts of the Church by actively, reverently, and attentively participating in public worship, especially the Mass? Have I obeyed the precept of annual confession and Communion at Easter?'),
  (1, 6, 'Do I perhaps have other gods, that is to say, things for which I care more, or in which I trust more than God, such as money, superstitions, spirit-worship or other occult practices?'),
  (2, 1, 'Do I have genuine love for my neighbor, or do I misuse them for my own ends, or do to them what I do not wish to be done to me by others? Have I given grave scandal to them by my words and actions?'),
  (2, 2, 'Consider whether, within your family, you have contributed to the good and joy of others through patience and genuine love, whether as children you have been obedient to your parents, showing them honor and offering them help in their spiritual and material needs; or whether as parents, you have been careful to bring your children up in the Christian faith, helping them by good example and parental discipline; or as spouses you have been faithful to one another in your hearts and in your dealings with others?'),
  (2, 3, 'Do I share my goods with others who are poorer than myself? As far as I can, do I defend the oppressed, comfort the sorrowful, help those in need, or have I despised my neighbor, especially the poor, the frail, the old, strangers, and people of a different race?'),
  (2, 4, 'Am I mindful, in my life, of the mission I received at my Confirmation? Have I taken part in the apostolic and charitable works of the Church and in the life of the parish?'),
  (2, 5, 'Am I concerned for the good and prosperity of the human community in which I live, or do I spend my life caring only for myself? Do I take part, to the best of my ability, in promoting justice, morality, concord, and charity in human society? Have I done my civic duty? Have I paid my taxes?'),
  (2, 6, 'In my work or profession, am I just, industrious, honest, offering my services to society out of love? Have I given a fair wage to my employees and those who serve me? Have I kept my promises and contracts?'),
  (2, 7, 'Have I obeyed the lawful authorities and shown them due respect?'),
  (2, 8, 'If I am in a position of responsibility or authority, do I use it for my own benefit or for the good of others, in a spirit of service?'),
  (2, 9, 'Have I been truthful and faithful, or have I done harm to others by lies, calumny, detraction, rash judgment, or breaking confidentiality?'),
  (2, 10, 'Have I violated the life, physical health, reputation or honor, or goods of others? Have I caused them any loss? Have I advised or procured an abortion? Have I fostered hatred towards others? Have I cut myself off from others through quarrels, enmity, insults, or anger? Have I, through culpable selfishness, neglected to bear witness to the innocence of my neighbor?'),
  (2, 11, 'Have I stolen things that do not belong to me? Have I unjustly and inordinately desired them or damaged them? Have I made restitution of stolen goods and reparation for damage?'),
  (2, 12, 'If I have suffered injuries, have I been ready, for the love of Christ, to grant peace and forgiveness, or do I harbor hatred and desire for revenge?'),
  (3, 1, 'What is the fundamental motivating force of my life? Am I inspired by the hope of eternal life? Have I tried to grow in the spiritual life by prayer, by listening to and meditating on the word of God, by partaking in the Sacraments, by self-denial? Have I tried to control my vices, my evil passions and inclinations, such as envy or the love of food and drink? Have I, motivated by pride and boastfulness, exalted myself in the sight of God and had contempt for others, considering myself better than them? Have I imposed my will on others, not respecting the liberty and rights of others?'),
  (3, 2, 'What use have I made of my time, of my powers, the gifts which I have received from God, like the talents of the Gospel? Do I use these things to make myself more perfect day by day? Have I been lazy and slothful?'),
  (3, 3, 'Have I borne the sorrows and difficulties of life patiently? To what extent have I disciplined myself so as to “make up those things which are lacking in the Passion of Christ”? Have I kept the law of fasting and abstinence?'),
  (3, 4, 'Have I preserved my senses and my whole body in purity and chastity as a temple of the Holy Spirit destined for resurrection and glory and as a sign of the love which the faithful God has for his people, as is clearly manifest in the Sacrament of Matrimony? Have I debased my flesh by fornication, impurity, unworthy words and thoughts, or disordered desires or actions? Have I indulged my appetites? Have I indulged in readings, conversations, or watched things contrary to Christian and human decency? Have I incited others to sin by my own indecency? Have I kept the moral law in married life?'),
  (3, 5, 'Have I acted contrary to my conscience through fear or hypocrisy?'),
  (3, 6, 'Have I always tried to act truly in the freedom of the children of God, according to the law of the Spirit, or am I the slave of any passion?')
) AS q (saying_number, question_position, text)
JOIN gospel_sayings s ON s.number = q.saying_number
ON CONFLICT (gospel_saying_id, question_position) DO UPDATE SET text = excluded.text;

-- Source: Supplementary Questions to Examine Conscience in Light of Catholic Social Teaching.
-- Copyright © 2010, United States Conference of Catholic Bishops, Washington, D.C. All rights reserved.
INSERT INTO catholic_social_teaching_themes (position, title) VALUES
  (1, 'Life and Dignity of the Human Person'),
  (2, 'Call to Family, Community, and Participation'),
  (3, 'Rights and Responsibilities'),
  (4, 'Option for the Poor and Vulnerable'),
  (5, 'The Dignity of Work and the Rights of Workers'),
  (6, 'Solidarity'),
  (7, 'Care for God’s Creation')
ON CONFLICT (position) DO UPDATE SET title = excluded.title;

INSERT INTO catholic_social_teaching_questions (theme_id, question_position, text)
SELECT t.id, q.question_position, q.text
FROM (VALUES
  (1, 1, 'Do I respect the life and dignity of every human person from conception through natural death?'),
  (1, 2, 'Do I recognize the face of Christ reflected in all others around me whatever their race, class, age, or abilities?'),
  (1, 3, 'Do I work to protect the dignity of others when it is being threatened?'),
  (1, 4, 'Am I committed to both protecting human life and to ensuring that every human being is able to live in dignity?'),
  (2, 1, 'Do I try to make positive contributions in my family and in my community?'),
  (2, 2, 'Are my beliefs, attitudes, and choices such that they strengthen or undermine the institution of the family?'),
  (2, 3, 'Am I aware of problems facing my local community and involved in efforts to find solutions? Do I stay informed and make my voice heard when needed?'),
  (2, 4, 'Do I support the efforts of poor persons to work for change in their neighborhoods and communities? Do my attitudes and interactions empower or disempower others?'),
  (3, 1, 'Do I recognize and respect the economic, social, political, and cultural rights of others?'),
  (3, 2, 'Do I live in material comfort and excess while remaining insensitive to the needs of others whose rights are unfulfilled?'),
  (3, 3, 'Do I take seriously my responsibility to ensure that the rights of persons in need are realized?'),
  (3, 4, 'Do I urge those in power to implement programs and policies that give priority to the human dignity and rights of all, especially the vulnerable?'),
  (4, 1, 'Do I give special attention to the needs of the poor and vulnerable in my community and in the world?'),
  (4, 2, 'Am I disproportionately concerned for my own good at the expense of others?'),
  (4, 3, 'Do I engage in service and advocacy work that protects the dignity of poor and vulnerable persons?'),
  (5, 1, 'As a worker, do I give my employer a fair day’s work for my wages? As an owner, do I treat workers fairly?'),
  (5, 2, 'Do I treat all workers with whom I interact with respect, no matter their position or class?'),
  (5, 3, 'Do I support the rights of all workers to adequate wages, health insurance, vacation and sick leave? Do I affirm their right to form or join unions or worker associations?'),
  (5, 4, 'Do my purchasing choices take into account the hands involved in the production of what I buy? When possible, do I buy products produced by workers whose rights and dignity were respected?'),
  (6, 1, 'Does the way I spend my time reflect a genuine concern for others?'),
  (6, 2, 'Is solidarity incorporated into my prayer and spirituality? Do I lift up vulnerable people throughout the world in my prayer, or is it reserved for only my personal concerns?'),
  (6, 3, 'Am I attentive only to my local neighbors or also those across the globe?'),
  (6, 4, 'Do I see all members of the human family as my brothers and sisters?'),
  (7, 1, 'Do I live out my responsibility to care for God’s creation?'),
  (7, 2, 'Do I see my care for creation as connected to my concern for poor persons, who are most at risk from environmental problems?'),
  (7, 3, 'Do I litter? Live wastefully? Use energy too freely? Are there ways I could reduce consumption in my life?'),
  (7, 4, 'Are there ways I could change my daily practices and those of my family, school, workplace, or community to better conserve the earth’s resources for future generations?')
) AS q (theme_position, question_position, text)
JOIN catholic_social_teaching_themes t ON t.position = q.theme_position
ON CONFLICT (theme_id, question_position) DO UPDATE SET text = excluded.text;
