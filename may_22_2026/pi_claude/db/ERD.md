# Ferrotype — ERD (offline view)

DBML source: [`./schema.dbml`](./schema.dbml).
Hosted ERD: build with `dbdocs build db/schema.dbml` (requires `npm i -g dbdocs`).

```mermaid
erDiagram
  WAITLIST {
    int id PK
    text name
    text email "unique"
    text use_case
    int created_at
  }
  SETTINGS {
    text user_id PK
    text theme
    text email
    text phone
    text card_last4
    text card_exp
    int credits
    int telemetry_visible
    int updated_at
  }
  PROJECTS {
    text id PK
    text user_id
    text title
    text category "≤30c"
    text description "≤500c"
    text icon
    int created_at
    int updated_at
  }
  IMAGES {
    text id PK
    text project_id FK
    text title
    text description "≤500c"
    text source_path
    text video_path
    text current_version_id FK
    text status "idle|queued|processing|done|failed"
    int created_at
    int updated_at
  }
  COMMENTS {
    text id PK
    text image_id FK
    text body
    int is_initial
    text version_label "v1, v2..."
    text video_path
    text rendered_prompt "system + chained prompt"
    int created_at
  }
  JOBS {
    text id PK
    text image_id FK
    text comment_id FK
    text status
    int started_at
    int finished_at
    text error
    int created_at
  }

  PROJECTS ||--o{ IMAGES : contains
  IMAGES ||--o{ COMMENTS : "version history"
  IMAGES ||--o{ JOBS : queues
  COMMENTS ||--o| JOBS : "renders into"
  IMAGES ||--o| COMMENTS : "current_version_id"
```

## Notes

- **Single guest user.** `settings.user_id = 'guest'`. Projects also carry `user_id='guest'` to be future-friendly.
- **Versions are comments.** The first comment per image is the initial prompt (`is_initial=1`). Each subsequent comment is a refinement that enqueues a regeneration job. The image's `current_version_id` is updated when a job completes.
- **Generation is faked.** Jobs flip `queued → processing → done` on a server-side ticker; the produced "video" is the project asset's source loop. Real model wiring is out of scope.
- **Credits column exists but is informational** for the demo (decremented when a comment is sent).
