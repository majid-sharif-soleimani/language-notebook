# Language Notebook (دفتر زبان)

Personal language-learning notebook. Version 1 runs as a claude.ai artifact for Swedish; version 2 will become a standalone app (ASP.NET Core + PostgreSQL) with separate profiles, including English for a second learner.

## Version 1 (claude.ai artifact)

- `index.html` is the whole app. It uses the artifact runtime capabilities `db`, `user`, `sample` and `downloads`.
- Data is stored per viewer under `data/users/<id>/`.

### Data model (per user)

| Path | Contents |
|---|---|
| `profile` | active course, native language |
| `course-<lang>` | level, course start date |
| `course-<lang>/errors/<category>` | count, first/last seen, examples, sessions since last seen, practice accuracy |
| `course-<lang>/cards/<id>` | front, back, example, SM-2 style scheduling fields |
| `course-<lang>/sessions/<id>` | kind, date, minutes, topic, summary, error count, score |
| `course-<lang>/scores/w<n>` | weekly 1-5 scores per skill |

An error category counts as resolved after three analysed sessions without it, and as improving when recent practice accuracy is 80% or higher.

The JSON export in Progress > Settings mirrors this model, so it can be imported into the version 2 database.
