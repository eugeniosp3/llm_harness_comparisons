# Cinematic — Database ERD

> Render at dbdocs.io with `dbdocs build dbdiagram.md`

```dbml
Project cinematic {
  database_type: 'SQLite'
  Note: 'Image-to-video generation platform. All tables stored in local SQLite via better-sqlite3.'
}

Table projects {
  id integer [primary key, increment]
  title text [not null]
  description text
  category text [note: 'max 30 characters']
  icon text [not null, note: 'one of 20 Lucide icon keys']
  created_at datetime [default: `CURRENT_TIMESTAMP`]

  Note: 'A project groups multiple images for batch generation (e.g., social media calendar)'
}

Table images {
  id integer [primary key, increment]
  project_id integer [not null, ref: > projects.id]
  title text [not null]
  description text [note: 'max 500 characters']
  image_path text [not null, note: 'uploaded source image path']
  video_path text [note: 'generated video path, null until complete']
  prompt text [note: 'user-provided direction appended to locked system prompt']
  status text [default: 'pending', note: 'pending | generating | complete']
  created_at datetime [default: `CURRENT_TIMESTAMP`]

  Note: 'Each image goes through comment-driven version history to refine the generated video'
}

Table comments {
  id integer [primary key, increment]
  image_id integer [not null, ref: > images.id]
  content text [not null, note: 'initial prompt or follow-up change request']
  version_number integer [not null, note: 'monotonic per image; 1 = initial prompt']
  created_at datetime [default: `CURRENT_TIMESTAMP`]

  Note: 'Every comment triggers a regeneration. Comments preserve full context of all prior versions.'
}

Table waitlist {
  id integer [primary key, increment]
  email text [not null, unique]
  created_at datetime [default: `CURRENT_TIMESTAMP`]

  Note: 'Invite-only access. Users join waitlist; no self-registration.'
}

Table settings {
  id integer [primary key, note: 'singleton row; CHECK(id = 1)']
  theme text [default: 'dark']
  email text
  contact_info text

  Note: 'User preferences. No auth layer — single shared state for demo.'
}
```

## Relationships

- `projects` ← 1:N → `images` (cascade delete)
- `images` ← 1:N → `comments` (cascade delete)
- `waitlist` is standalone
- `settings` is a singleton

## Indexes

- Implicit: `images.project_id`, `comments.image_id`, `waitlist.email`
