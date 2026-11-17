# Arrow Way implementation status — 16 November 2026

**Incomplete; not a 500-Special release.** Eight development boards exist. They pass structural and solution checks, but the Fish silhouette does not yet meet the supplied visual reference. No board is being counted as an accepted shipped Special. The 492 remaining masks/boards have not been authored.

## Implemented

- Shared logical grid schedule in `src/game/progression.ts`: 10, 14, 20, 24, 30, 36, 40, 48, 56, 64 at the requested milestones. Campaign levels above 500 retain 64. Campaign Level 10 now uses the regular generator.
- Campaign density ramps within each grid stage; longer segments on larger boards. Candidate exit lookup uses row/column extents. Generator schema version increased from 3 to 4; old attempt IDs regenerate at the saved campaign level, retaining settings.
- Removed coordinate-50 self-collision limit.
- Zoom limit derives from fitted cell size (44-screen-pixel cells at maximum). Fixed cumulative pan overcounting, recognition when a second finger joins, tap cancellation, zoomed selection tolerance, and fit recalculation on layout changes. Replaced thousands of dot components with one SVG path. Native pinch/pan still requires device testing.
- Home Specials entry, virtualized responsive selection, on-demand local JSON board loading, mode-isolated attempts, sequential completion/unlock state, replay, migration and saved list position. Daily sessions also no longer overwrite campaign progress.
- Leaving during move animation resolves the pending move once before unmounting.
- Offline seeded build, per-region validation, overlap and head checks, gameplay collision replay, repeatability checks, actual-arrow SVG thumbnails and contact sheet. Initial tile-based layouts were rejected visually and replaced with seeded reverse-removal packing.
- Web preview support, including a web-only no-ad adapter and fixes for SVG accessibility wrappers and the menu gradient.

## Catalog count

| Category | Generated development boards | Required |
|---|---:|---:|
| Fruits | 1 | 60 |
| Vegetables | 1 | 50 |
| Insects | 1 | 50 |
| Animals | 1 | 110 |
| Everyday objects | 1 | 100 |
| Trees and plants | 1 | 55 |
| Food and treats | 1 | 45 |
| Transport | 1 | 30 |
| Total | 8 | 500 |

Subjects: Apple, Fish, Butterfly, Carrot, Rocket, Oak Tree, Mug, Ice Cream. Animals and insects contain no eyes/faces. All have named defining regions. All generated boards use bounded seeded packing retries; no fallback boards are used. Coverage thresholds are 90% overall and 75% per named region, with actual per-board totals in `previews/specials/validation.json`. These numeric checks do **not** establish visual acceptance.

## Commands and results

- `npm run typecheck`: passed.
- `npm test`: 22 tests passed. Includes the existing animation, collision, hint, lives and ad tests, new campaign boundaries, old save migration, self-collision above coordinate 50, all eight development boards, Special unlock/replay persistence, a synthetic 499→500 state transition, and large-board coordinate hit tests.
- `npm run specials:preview`: regenerates and validates the eight-board development batch, JSON catalog/boards, SVG thumbnails and contact sheet.
- `npm run specials:build`: **fails intentionally: 8 !== 500**. Also enforces exact category counts and silhouette signatures. Never use the preview build as evidence of completion of the 500-board requirement.
- `npm run export:android`: production JS/Hermes export passed. This is a bundling check, not a verified release or installed APK.
- Browser preview: `npx expo start --web --port 8082 --offline`.

## Exercised milestones and flows

Automated generation/solution checks covered regular levels 9/10, 24/25, 49/50, 74/75, 119/120, 179/180, 249/250, 349/350, 449/450, 500/501. Every board was checked for scheduled size, broad spatial spread, no fallback, legal solution replay, retry and save-schema restore. The shared progression function applies to Specials, but actual Special boards at these boundaries do not exist yet.

In the actual React Native **web preview**, exercised Home → Specials, initial Special 1 available/Special 2 locked, complete Special 1 by tapping the playable arrows, return to selection, Special 2 available/Special 3 locked, browser reload, restored unlocks, and opening Fish at a 320×568 viewport. Campaign remained at Level 1. Screenshots: `previews/specials/unlock-phone.jpg` and `previews/specials/fish-phone.jpg`.

No Android emulator or physical device was exercised. No claim is made for native multi-touch, zoom/pan on a real 20×20/30×30/64×64 in-app board, or a real 499→500 content flow. The corresponding math/state tests are not substitutes for those checks.

## Required work before acceptance

1. Repair Fish and the early silhouettes to read from their arrow paths. Use the user's trophy/anchor/animal/bird examples as the visual target; coverage alone is insufficient.
2. Author and review the remaining 492 genuinely distinct masks in the exact category counts, reserving fine detail for larger grids. Extend duplicate checks to normalized silhouettes across sizes; current signatures cover exact rotations/reflections at the same grid size.
3. Generate and visually review all 500 playable boards and all contact sheets. Repair failures; record the results. The current packer still needs performance evaluation on large masks.
4. Verify a richer difficulty curve for Specials, including planned dependency depth. Current pressure is not an acceptance-tested difficulty metric.
5. Exercise the complete requested native interaction, failure/retry/replay, save restoration, accessibility and small/tall/tablet matrix, including all grid boundaries and 499→500.
6. Run the strict catalog build successfully, then rerun the test suite and production Android export against that complete catalog.
