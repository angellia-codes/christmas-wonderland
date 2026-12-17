# Decor your Nutcracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a fifth studio, "Decor your Nutcracker". Visitors dress a clay nutcracker part by part, add extra stickers, then export, save and earn a passport stamp.

**Architecture:** A pure TypeScript design model and reducer under `/features/nutcracker`, rendered by a React Konva stage. Each part is drawn by filling a colour mask and compositing a clay shading layer on top. Extras, history, export and save reuse the app's shared editor primitives.

**Tech Stack:** Next.js (App Router), React, TypeScript, React Konva, Tailwind, Framer Motion, IndexedDB, Vitest + React Testing Library, Playwright.

**Spec:** `/mnt/project-files/specs/2026-12-17-nutcracker-studio-design.md` (read it alongside this plan).

## Prerequisite (read first)

No code existed when this plan was written (2026-12-17). It assumes the base app from the PRD (Phases 1 to 3) is built first, with these shared pieces. If their real names differ, use the real ones and keep the behaviour.

- `@/lib/editor/history`: `useHistory<T>(initial: T)` → `{ state, commit(next: T), undo(), redo(), reset(), canUndo, canRedo }`
- `@/components/editor/StickerLayer`: renders and edits `StickerItem[]` (move, resize, rotate, delete, bring forward)
- `@/lib/export`: `exportStage(stage: Konva.Stage, opts: { pixelRatio: number; mimeType: 'image/png' }) => Promise<Blob>`
- `@/lib/storage`: `saveCreation({ type: CreationType; blob: Blob; data: unknown }) => Promise<string>`
- `@/features/passport`: `awardStamp(id: StampId) => Promise<void>`, the stamp registry, and the certificate check

## Global Constraints

- Palette (exact): `#E85D5D`, `#39765A`, `#F5C66A`, `#F5B9C8`, `#FFFFFF`, `#59443A`. Beard colours are separate: white, brown, gold.
- Parts: `hat | face | jacket | belt | trousers | boots`. Styles are per the spec §3 table.
- Default look: red jacket, green trousers, black-brown boots, gold belt, tall red hat, happy face, white beard.
- The plaque is prefilled "Captain", with a maximum of 16 characters, in Fredoka.
- Background: `cream | snow | transparent`. Transparent applies to PNG export only.
- Export has no UI in it and uses the same pixel ratio as the other studios (≥2).
- Swatches and tap targets are at least 44×44 px.
- Route `/nutcracker`, nav label "Nutcracker" placed after Photo Booth, creation type `nutcracker`, stamp "Nutcracker Captain".
- The nutcracker is an original design. Do not reference any ballet, film or brand nutcracker.

## Review Focus

1. **White and cream recolour** must look like clean clay, not grey. Covered by a pixel test in Task 2.
2. **Export before images finish loading** must not produce missing parts. Export waits for every asset to load (Task 6 test).
3. **Plaque input:** empty, emoji, 40 pasted characters, and leading or trailing spaces. The plaque must trim, cap at 16 characters, and show no "Captain" prefix when the field is empty (Task 1 test).
4. **Returning visitor who already has the old 4-stamp certificate:** they keep it, and the passport shows Nutcracker Captain as unearned (Task 6 test).
5. **Small parts on mobile** (the belt) must still be tappable. Each part has a hit area of at least 44 px (Task 4 test).

---

### Task 0: Clay asset set (art, runs in parallel with Tasks 1 to 4)

**Files:** Create `public/assets/nutcracker/{part}/{style}.shade.png` and `{style}.mask.png`, `base.png`, `extras/*.png`, `card.png`, and `public/assets/nutcracker/anchors.json`

- [ ] One base body, plus shading and mask pairs for: hats `soldier, crown, santa`, faces `happy, wink, surprised` (the beard is its own mask in the face pair), jackets `classic, double, sweater`, belts `plain, sash`, plus `trousers/default` and `boots/default`.
- [ ] Shading layers are neutral grey and centred around mid-grey. Masks are pure white on transparent. All files share one canvas size (1024×1536), camera angle and lighting direction.
- [ ] 9 extras: medal, epaulettes, candy-cane sword, drum, wreath, holly, snowflake, star, present.
- [ ] `anchors.json` gives each part's `{ x, y }` offset on the base canvas.
- [ ] Commit: `assets: nutcracker clay parts`

Until the art lands, Tasks 1 to 6 use placeholder pairs (flat grey ovals) with the same filenames.

### Task 1: Design model and reducer

**Files:** Create `features/nutcracker/model.ts`, test `features/nutcracker/model.test.ts`

**Interfaces — Produces:**
```ts
export type PartId = 'hat'|'face'|'jacket'|'belt'|'trousers'|'boots';
export type PartState = { style: string; color: string };
export type NutcrackerDesign = { parts: Record<PartId, PartState>; extras: StickerItem[]; plaque: string; background: 'cream'|'snow'|'transparent' };
export const PALETTE: readonly string[]; export const BEARD_COLORS: readonly string[];
export const PART_STYLES: Record<PartId, readonly string[]>;
export const DEFAULT_DESIGN: NutcrackerDesign;
export function setPart(d: NutcrackerDesign, part: PartId, patch: Partial<PartState>): NutcrackerDesign;
export function surpriseMe(d: NutcrackerDesign, rng?: () => number): NutcrackerDesign;
export function normalizePlaque(input: string): string;
```
For the face, `color` is the beard colour and must be one of `BEARD_COLORS`.

- [ ] **Step 1: Write failing tests.** Cover: `DEFAULT_DESIGN` matches the spec default look. `setPart` returns a new object and rejects a style or colour that is not allowed for that part (it returns the input unchanged). `surpriseMe` with a seeded rng changes at least one part and keeps every value valid. `normalizePlaque('  Nina  ')==='Nina'`, `normalizePlaque('x'.repeat(40)).length===16`, `normalizePlaque('🎄Bo')` keeps the emoji intact and does not split it, `normalizePlaque('')===''`.
- [ ] **Step 2:** `npx vitest run features/nutcracker/model.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3:** Implement. Cap the plaque by grapheme count with `Intl.Segmenter`.
- [ ] **Step 4:** Re-run. Expected: PASS.
- [ ] **Step 5:** Commit `feat(nutcracker): design model`.

### Task 2: Recolour compositor

**Files:** Create `features/nutcracker/recolor.ts`, test `features/nutcracker/recolor.test.ts` (uses the `canvas` npm package in the test environment)

**Interfaces — Produces:** `recolorPart(shade: CanvasImageSource, mask: CanvasImageSource, color: string): HTMLCanvasElement`, and `getRecolored(key: string, …same args)`, which caches the result by `${key}|${color}`.

- [ ] **Step 1: Write failing tests.** (a) On a mid-grey shade pixel (128), the output is within ΔE 3 of the target colour, for all 6 palette colours. (b) On a white target, a mid-grey shade pixel has luminance ≥ 0.92 (no grey muddiness). (c) Pixels outside the mask are transparent. (d) A second `getRecolored` call with the same key and colour returns the same canvas instance.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Fill the mask with the colour (`source-in`), then apply `soft-light` (or `overlay`) of the shading layer, where mid-grey is neutral. Stop when tests (a) and (b) pass. Document the chosen blend mode in a code comment.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `feat(nutcracker): clay recolour compositor`.

### Task 3: Studio state with history

**Files:** Create `features/nutcracker/useNutcrackerStudio.ts`, test alongside

**Interfaces — Consumes:** Task 1 and `useHistory`. **Produces:** `useNutcrackerStudio()` → `{ design, activePart: PartId|'extras', setActivePart, changePart(part, patch), surprise(), setPlaque(s), setBackground(b), setExtras(items), undo, redo, reset, canUndo, canRedo }`

- [ ] **Step 1: Failing tests (renderHook).** Each `changePart` is one undo step. `surprise()` followed by `undo()` restores the previous design exactly. `reset()` returns `DEFAULT_DESIGN`. `setPlaque` stores the normalised value.
- [ ] **Steps 2–5:** Run to see it fail, implement, run to see it pass, then commit `feat(nutcracker): studio state`.

### Task 4: Nutcracker stage

**Files:** Create `features/nutcracker/NutcrackerStage.tsx`, test alongside

**Interfaces — Consumes:** Tasks 1 to 3, `StickerLayer`, `anchors.json`. **Produces:** `<NutcrackerStage design activePart onSelectPart(part) stageRef />`

- [ ] **Step 1: Failing tests.** Layer order is background → base+plaque → boots → trousers → jacket → belt → face → hat → extras (assert on Konva node `zIndex` by node `name`). Tapping a part's node calls `onSelectPart(part)`. Every part node's hit rectangle is ≥ 44 px in screen units at a 375 px viewport width. With `background:'transparent'`, there is no background node.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Draw each part with a Konva `Image` from `getRecolored`. Give small parts an invisible padded hit `Rect`. Highlight the active part with a soft glow (`shadowColor #F5C66A`). On change, play a small wobble (scale 1 → 1.04 → 1, 200 ms) unless `prefers-reduced-motion` is set.
- [ ] **Steps 4–5:** Run to see it pass, then commit `feat(nutcracker): stage`.

### Task 5: Studio page and controls

**Files:** Create `app/nutcracker/page.tsx`, `features/nutcracker/PartTabs.tsx`, `StylePicker.tsx`, `SwatchRow.tsx`, `ExtrasTray.tsx`, `PlaqueField.tsx`. Playwright test `e2e/nutcracker.spec.ts`.

- [ ] **Step 1: Failing e2e test.** Visit `/nutcracker`, tap Jacket, tap pink, and confirm the jacket swatch shows as selected. Tap the hat on the canvas and confirm the Hat tab becomes active. Add a medal from Extras. Click Undo twice and confirm the jacket is back to red. Click Reset, confirm the dialog appears, and confirm the design returns to the default. Run at both 375×812 and 1280×800.
- [ ] **Step 2:** Run `npx playwright test e2e/nutcracker.spec.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. Desktop shows a side panel and mobile shows a bottom sheet. Faces show `BEARD_COLORS` instead of `PALETTE`. Show the background picker. Show the "Surprise me" button (Lucide `Shuffle`). Show Rudy's first-visit hint "Tap any part to dress me up!" and remember it with the localStorage key `cw.nutcracker.hintSeen`.
- [ ] **Steps 4–5:** Run to see it pass, then commit `feat(nutcracker): studio page`.

### Task 6: Preview, export, save, passport

**Files:** Modify `app/nutcracker/page.tsx`, `features/passport/stamps.ts`, `features/passport/certificate.ts`, `lib/storage/types.ts` (add `'nutcracker'` to `CreationType`). Tests: `features/nutcracker/export.test.ts`, `features/passport/certificate.test.ts`.

**Interfaces — Produces:** `exportNutcracker(stage, design): Promise<Blob>`, the stamp id `'nutcracker-captain'`

- [ ] **Step 1: Failing tests.** `exportNutcracker` awaits `assetsReady()` before export (mock a delayed image and assert export does not resolve until it loads). Transparent background gives a PNG with alpha at a corner pixel. Downloading or saving calls `awardStamp('nutcracker-captain')` once. The certificate requires all 5 stamps. A stored legacy certificate (4 stamps, `issuedAt` set) still shows as earned.
- [ ] **Steps 2–5:** Run to see it fail, implement (hide selection handles during export), run to see it pass, then commit `feat(nutcracker): export, save, stamp`.

### Task 7: App integration

**Files:** Modify the homepage activity grid, nav config, My Creations filters, and Lucky Wheel challenges. Extend `e2e/nutcracker.spec.ts`.

- [ ] **Step 1: Failing e2e test.** The homepage shows 5 activity cards, and "Decor your Nutcracker" links to `/nutcracker`. The nav order ends `… Photo Booth, Nutcracker, My Creations`. After saving a nutcracker, the My Creations "Nutcracker" filter shows exactly that item. The Lucky Wheel list contains "Dress a nutcracker in all pink".
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Choose a balanced 5-card layout (2+3 or 3+2 on desktop, one column or scroll on mobile) using `public/assets/nutcracker/card.png`.
- [ ] **Steps 4–5:** Run the full Playwright suite once, then commit `feat(nutcracker): app integration`.

## Spec coverage

| Spec requirement | Task |
|---|---|
| NUT-01 | 1 |
| NUT-02 | 4, 5 |
| NUT-03 | 2 |
| NUT-04 | 5 |
| NUT-05 | 3, 5 |
| NUT-06 | 6 |
| NUT-07 | 6, 7 |
| NUT-08 | 4, 5 |
| NUT-09 | 1, 3 |
| NUT-10 | 1, 4, 5 |
| NUT-11 | 5 |
| Assets | 0 |
| Homepage, nav, gallery, Lucky Wheel | 7 |
