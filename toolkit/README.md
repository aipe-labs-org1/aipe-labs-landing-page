# Member toolkit

Skills, prompts, agents and templates shared with members after onboarding. Served from `/learn/toolkit` (members only, never from `public/`).

Source of truth is the strategy repo (`aipe-labs-repo`: `skills/`, `prompts/`, `agents/`). To publish an item:

1. Put the file in `toolkit/files/`. For a skill or agent folder, zip it first (`zip -r github-issues-skill.zip github-issues-skill/`).
2. Add an entry to `manifest.json`:

```json
{ "file": "github-issues-skill.zip", "title": "GitHub issues skill", "kind": "skill", "description": "Turns a product brief into small, buildable issues." }
```

`kind` is one of `skill`, `prompt`, `agent`, `template`. Only files listed in the manifest can be downloaded.
