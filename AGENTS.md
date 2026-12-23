# Game Gwent

Read docs/PROJECT_VISION.md, docs/GAME_RULES.md, docs/CARD_ABILITIES.md,
docs/FACTIONS.md, docs/ARCHITECTURE.md, docs/ROADMAP.md and docs/DECISIONS.md.
Use FIRST_PROMPT.md for the next task.

## Working practices
- Inspect the existing repository and tests before editing. Preserve working
  functionality and the standalone TypeScript engine.
- Implement one roadmap milestone at a time. Run tests and build after changes.
- Keep rules deterministic, independent of React and explicit about time and seeds.
- Keep hidden information out of bot views and future multiplayer client views.
- Use replaceable placeholder assets. Track rights and provenance before release.
- Document assumptions and changed behavior. Never commit secrets.
