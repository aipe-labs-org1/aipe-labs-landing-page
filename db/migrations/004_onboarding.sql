-- What a paid member tells us before Day 1, so the team can tailor help (onboarding step after payment)
create table onboarding (
  user_id         uuid primary key references users(id) on delete cascade,
  cohort          text not null,
  github_username text not null,
  background      text not null check (background in ('non-technical', 'some-code', 'developer')),
  idea            text not null,                 -- what they will ship in 14 days (prefilled from the application)
  stage           text not null check (stage in ('idea', 'prototype', 'built', 'live')),
  ai_tool         text not null check (ai_tool in ('claude', 'codex', 'both')),
  stack           text not null check (stack in ('vercel-supabase', 'firebase-gcp', 'unsure')),
  os              text not null check (os in ('mac', 'windows', 'linux')),
  ai_plan         text not null check (ai_plan in ('claude', 'chatgpt', 'both', 'none')),
  notes           text,
  completed_at    timestamptz not null default now()
);
alter table onboarding enable row level security;
