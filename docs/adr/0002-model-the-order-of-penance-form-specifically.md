# Model the Order of Penance form specifically, with Preliminary questions in their own table

The Order of Penance form is a second examination, separate from the Commandments and Church precepts. Its source groups questions under three sayings of the Lord, not by Commandment, and one numbered item can touch several Commandments, so linking its questions to them would be our own editorial work. We model this one form with three tables: `order_of_penance_preliminary_questions`, `order_of_penance_gospel_sayings` and `order_of_penance_gospel_saying_questions`. The Preliminary questions are a different kind of thing from the rest: they ask how a penitent approaches the Sacrament of Penance, are asked before all others, and sit under no Gospel saying. [Issue #31](https://github.com/luis-neira/maria-api/issues/31)

## Considered options

- **Link each question to a Commandment or Church precept.** Rejected: it drops the source's grouping and forces us to split paragraphs or pick a Commandment the source never names.
- **General `forms`, `form_groups` and `form_questions` tables.** Rejected: we have only one form of this shape, and a general model built from one example is likely to guess wrong about the next.
- **Preliminary questions as an ordinary group with no Gospel saying.** This needs one table fewer and reads the whole form in one query. Rejected: it makes the saying optional and puts a different kind of question in the same structure.

## Consequences

- Reading the whole form means reading the Preliminary questions separately from the Gospel sayings and their questions. The order between the two is not stored, so whatever presents the form must put the Preliminary questions first.
- A second form of this shape needs its own tables, or a migration that moves these rows into a general model.
