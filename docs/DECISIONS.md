# Decisions

## Agreed
- Web first, responsive and designed for phones as a primary device.
- Player versus computer is a permanent core mode.
- Private rooms are the first multiplayer scope. Other modes can come later.
- Gwent-inspired initial mechanics, with expandable battlefield and rules.
- Starter access plus rewards and currency/crafting are the intended collection
  model. Enable all cards during development for balance testing.
- Fixed starter decks and custom restricted decks are both desired.
- Four rarity tiers are planned. Copy limits must be explicitly represented.
- A 60-second turn expires as a pass.
- Female characters feature initially, with a broader inclusive roster later.
- Admin dashboard is needed.
- Advanced AI is optional and motivated by learning.
- Ads and paid packs may be considered in version 2. Monetization is undecided.

## Technical recommendations accepted
React, TypeScript, Vite, standalone engine, simple bot, later Node/Fastify,
WebSockets, PostgreSQL and Prisma. Vitest and Playwright for testing.
Use Git and document architecture in the repository.

## Prototype assumptions
See GAME_RULES.md for proposed defaults including round resolution, hand sizes,
rows and draw counts. These are provisional and should be reviewed after play.
Use original placeholder art while character rights are unresolved.

## Clarifications
Some numbered answers in the original discussion lacked their preceding
questions. The exact meaning of answers 3, 5 and 14 is not available in the
handoff. Do not infer additional requirements from them. Confirm them if
relevant to a later milestone.

## Decision log
Add dated entries here when a rule, technology or product decision changes.

### 2026-12-23 Phase 1 playtest defaults

- Aurora is human and Ember is CPU. Each mirrored deck has 24 units including two shared neutral cards. Copy limits are 3 common, 2 rare, 2 epic and 1 legendary. No custom deck cap or hand cap yet.
- Each unit has one fixed row, Front or Rear. A tap plays directly there. Names and symbols are original placeholders or typographic glyphs. No special effects.
- A move arriving at or after the deadline counts as a pass. Turn numbers guard against duplicate actions. Local time keeps running in background tabs and expiry resolves when callbacks resume.
- The CPU tries to take the lead cheaply and passes when ahead by ten or ahead after the human passes. Balance remains open for playtesting.
