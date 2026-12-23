# Game Gwent

Read docs/PROJECT_VISION.md, docs/GAME_RULES.md, docs/ARCHITECTURE.md,
docs/ROADMAP.md and docs/DECISIONS.md before implementation. The current
milestone is the single-player browser prototype.

## Working practices
- Use TypeScript with strict checking. Keep the rules independent of React,
  networking, persistence and rendering.
- Implement small, testable increments. Explain changes in plain language
  and show commands to run the app and tests.
- Treat rules marked proposed as defaults for the prototype. Record changes
  in docs/DECISIONS.md. Ask about consequential ambiguities before locking
  in permanent product decisions.
- Test scoring, legal moves, passing, timers and match outcomes.
- Use original or placeholder art and names. Keep asset references replaceable.
- Never commit secrets. Avoid adding infrastructure before it is needed.
- Preserve future support for server-authoritative multiplayer and bots.
- Update the roadmap and relevant documents as work progresses.
