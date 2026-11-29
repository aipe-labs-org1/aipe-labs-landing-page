-- Supabase exposes the public schema over its REST API. RLS with no policies
-- blocks that API completely; the app connects as the owner and bypasses RLS.
-- Harmless on other Postgres hosts.
alter table users enable row level security;
alter table enrollments enable row level security;
alter table lesson_progress enable row level security;
alter table login_tokens enable row level security;
alter table sessions enable row level security;
alter table applications enable row level security;
alter table application_events enable row level security;
alter table schema_migrations enable row level security;
