# Local card artwork

All 29 playable cards and two leaders have original geometric placeholder landscapes. The tower, horned mask and compass distinguish Northern Realms, Monsters and Neutral. They are faction emblems, not character portraits. Only replace them with art you have rights to use. Record the creator, permission and source before release.

## Files and naming

- Look up the card or leader in `packages/cards/names.json`. Copy its exact lowercase `referenceId`.
- Save one WebP at `apps/web/public/cards/<referenceId>.webp`. For example, Catapult is `apps/web/public/cards/nr_catapult.webp`. The production URL at the default base is `/cards/nr_catapult.webp`.
- Use 2:3 portrait images, preferably 480 x 720 or 720 x 1080 pixels. Aim for 100 KiB or less using WebP quality around 80. Keep the subject near the upper middle, with space for strength in the top left. Compact cards crop vertically. Detail views show the full 2:3 frame. Leave names and statistics out of the image.
- Replace the file in place. No deck, engine, reference data or storage changes are needed. Filenames are case sensitive in deployment.

`apps/web/CardArtwork.tsx` uses the Vite base URL and lazy browser loading. An inline faction emblem fills the reserved space when an image fails. Art is decorative and the visible card text supplies the accessible name. Opening the catalogue can prefetch nearby thumbnails. Match setup requests only the selected leaders.

## Local preview

From the repo root, install dependencies with `npm ci` on a fresh checkout. Run `npm run dev` and open the printed URL. Check setup, deck builder, mulligan, hand, battlefield and detail views. Hard-refresh after replacing an image at the same URL. To check production output use `npm run build` and `npx vite preview apps/web`. Vite copies the public directory into `apps/web/dist` during the build. See [Vite public assets](https://vite.dev/guide/assets.html#the-public-directory).

To generate only missing placeholder files, run `node scripts/card-placeholders.mjs` with Playwright Chromium installed. For Edge in PowerShell first set `$env:ART_BROWSER = "msedge"`. Existing artwork is never overwritten. This optional development tool does not run on startup or during deployment.

## Vercel

Commit the changed WebPs and push the feature branch to the connected Git repository. For a repo-root Vercel project use build command `npm run build` and output directory `apps/web/dist`. Check the preview deployment and open a changed image URL directly. After review, merging into the configured production branch triggers the production deployment when automatic Git deployments are enabled. See [Vercel Git deployments](https://vercel.com/docs/deployments/git). If an older image persists, check the deployed commit, path casing and browser cache.
