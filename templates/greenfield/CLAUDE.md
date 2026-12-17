<!-- template-note -->
> **Template file.** Copied into a new project by agent-skills' `scripts/new-project.js`, which removes this note. It does not apply to work on the agent-skills repository itself.
<!-- /template-note -->
@AGENTS.md

## Claude Code specifics

- **Skills:** `.claude/settings.json` enables the agent-skills plugin. Run the lifecycle through its commands (`/spec`, `/plan`, `/build`, `/test`, `/review`, `/ship`, `/constraints`); plain requests also route to the skills.
- **Before flipping a spec to Done:** run the `doc-sync` agent (`.claude/agents/doc-sync.md`) over it.
- **Review memory before marking Done (hard gate):** no memory may still describe a shipped feature as planned or backlog. Auto-memory is per machine; anything another machine needs belongs in the repo's docs, not only in memory.
- **`.env` is unreadable by design** (`permissions.deny` in `.claude/settings.json`). Ask the human for a value instead of looking for a way round it.
- **When a session ends with code changed,** say which checks ran and which did not; `local-ci.mjs` prints the list.
