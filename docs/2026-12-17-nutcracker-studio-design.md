# Decor your Nutcracker — Feature Design

Date: 2026-12-17 · Status: draft for approval · Companion to `Christmas_Wonderland_PRD.md` and `Christmas_Wonderland_Design_Guide.md`

## 1. Intent

Add a fifth creative studio, **Decor your Nutcracker**, where visitors dress up a cute clay-style nutcracker toy soldier part by part, add a few festive extras, and download the result, like the other studios.

Why: it adds a studio built around a classic Christmas character, and it feels different from the existing "place items on a tree or cookie" studios. Most of the work happens in the part-by-part dress-up step, which the existing studios don't have.

## 2. Goals, non-goals, anti-goals

**Goals**
- Two-step creation: (1) dress up by parts, (2) optional extras stickers.
- Every combination still reads as a proper, charming nutcracker.
- Fast and thumb-friendly on mobile. A good result takes under a minute.
- Same export, save, gallery and passport behaviour as the other studios.

**Non-goals**
- Free drawing or painting.
- A rotatable 3D model.
- Animation of the finished nutcracker in the export.

**Anti-goals** (failure even if it works)
- The nutcracker looks flat or vector next to the clay tree, cookies and Rudy.
- It resembles a specific ballet, film or brand nutcracker. It must be an original design.
- Recoloured parts look muddy or grey, especially white and cream.
- It feels like a reskinned Cookie Studio.

## 3. The experience

Route: `/nutcracker` · Nav label: "Nutcracker" · Homepage card: "Decor your Nutcracker".

```
┌─────────────── Nutcracker Studio ───────────────┐
│ [Hat][Face][Jacket][Belt][Trousers][Boots][Extras] │  part tabs
│                                                  │
│            nutcracker on a small base            │  tap a part → jumps to its tab
│            with name plaque "Captain ___"        │
│                                                  │
│ Style:  [tall soldier hat] [crown] [Santa hat]   │  shown when the part has styles
│ Colour: 6 palette swatches                       │
│ ↶ ↷  Reset   Surprise me   Preview   Download    │
└──────────────────────────────────────────────────┘
```

On mobile the canvas sits on top, with the tabs and swatches in a bottom sheet. On desktop the tabs and swatches sit in a side panel.

### Step 1: dress up by parts

| Part | Styles | Colour |
|---|---|---|
| Hat | Tall soldier hat, Crown, Santa hat | 6 palette colours |
| Face | 3 expressions (happy, cheeky wink, surprised) | Beard/moustache: white, brown, gold |
| Jacket | Classic soldier, Double-breasted, Cosy sweater | 6 palette colours |
| Belt / sash | Plain belt, Gold sash | 6 palette colours |
| Trousers | — | 6 palette colours |
| Boots | — | 6 palette colours |

Palette: Christmas Red #E85D5D, Forest Green #39765A, Golden Yellow #F5C66A, Pastel Pink #F5B9C8, Snow White #FFFFFF, Dark Brown #59443A. Swatches are at least 44×44 px.

- You can pick a part from the tabs or by tapping it on the nutcracker. The selected part gets a soft highlight.
- Default look: red jacket, green trousers, black-brown boots, gold belt, tall red hat, happy face, white beard.
- **Surprise me** randomises every part's style and colour in one step, so a single undo reverses it.

### Step 2: extras tray

About 8 to 10 clay stickers: medal, gold epaulettes (pair), candy-cane sword, drum, small wreath, holly sprig, snowflake, star, tiny present. These behave exactly like Cookie Studio decorations (shared editor): tap-to-add or drag, then move, resize, rotate, delete and bring forward.

### Also

- **Name plaque** on the base: an optional text field, prefilled "Captain", with a maximum of 16 characters and Fredoka font.
- **Background:** Plain cream, Snowy scene, or Transparent. Transparent applies to PNG export only.
- **Rudy** shows a one-line hint on first visit ("Tap any part to dress me up!"), which can be dismissed. A local flag remembers that it was seen.

## 4. Integration with the rest of the app

- **Homepage:** a fifth activity card with its own clay illustration. The grid becomes 5 cards: 2+3 or 3+2 on desktop, a single column or horizontal scroll on mobile. The builder picks whichever looks balanced.
- **Navigation:** add "Nutcracker" after Photo Booth.
- **My Creations:** new creation type `nutcracker` with its own filter chip and card badge.
- **Christmas Passport:** new stamp, **Nutcracker Captain – Dressed up a nutcracker**, awarded on first download or save. The certificate now requires **5** stamps. Visitors who already earned the old 4-stamp certificate keep it, and their passport shows the new stamp as the one left to earn.
- **Lucky Wheel:** add the challenge "Dress a nutcracker in all pink".

## 5. Approaches considered

| | Approach | Trade-off | Verdict |
|---|---|---|---|
| **A** | **Clay-rendered parts with recolour masks.** Each part style has a neutral shading layer and a flat colour mask. The app fills the mask with the chosen colour and composites the shading on top (multiply for shadows, screen/overlay for highlights). | Matches the clay world, and one asset pair per style covers all colours. Needs about 20 asset pairs aligned to a shared skeleton, and light colours need tuned shading. | **Chosen** (Angel) |
| B | Vector SVG parts with gradient shading | Cheapest and sharp at any size, but reads flat next to the clay assets and the guide warns against style mixing and heavy gradients. | Rejected |
| C | Real 3D model (three.js) | Most impressive, but heavy on phones, needs a different export pipeline from every other studio, and much more work. | Rejected |

## 6. How it's built (decided parts)

- Same stack as the rest of the app: Next.js, React Konva, TypeScript, IndexedDB.
- **Feature folder:** `/features/nutcracker`. It reuses the shared editor primitives (history, selection handles, sticker layer, export, save).
- **Composition data** is kept separate from UI state:
  ```ts
  type NutcrackerDesign = {
    parts: Record<'hat'|'face'|'jacket'|'belt'|'trousers'|'boots',
                  { style: string; color: string }>;
    extras: StickerItem[];        // shared editor type
    plaque: string;
    background: 'cream' | 'snow' | 'transparent';
  };
  ```
- **Rendering order** (back to front): background → base and plaque → boots → trousers → jacket → belt → face → hat → extras.
- **Recolour:** each part is drawn by filling the mask with the colour, then compositing the shading layer on top. Cache the result per (style, colour) so switching tabs doesn't re-render.
- **History:** every part change, Surprise me, and sticker operation is one undo step.
- **Export:** rendered from the composition at 2× or more (same target resolution as the other studios), with no UI. PNG keeps transparency.
- **Assets:** 1 base body with skeleton anchors, 3 hats, 3 faces, 3 jackets, 2 belts, 1 trousers, 1 boots (about 14 shading+mask pairs), plus about 9 extras and 1 homepage card illustration. All share the same camera angle, lighting direction and scale, per Design Guide §2.

## 7. Requirements (PRD format)

| ID | Requirement | Priority |
|---|---|---|
| NUT-01 | Start with a default-dressed nutcracker | P0 |
| NUT-02 | Change style and colour per part from tabs or by tapping the figure | P0 |
| NUT-03 | Recoloured parts keep the clay shading in all 6 colours | P0 |
| NUT-04 | Extras: add, move, resize, rotate, delete | P0 |
| NUT-05 | Undo, redo, reset (with confirmation) | P0 |
| NUT-06 | Preview and high-resolution PNG export with no UI | P0 |
| NUT-07 | Save to My Creations; award passport stamp | P0 |
| NUT-08 | Touch-friendly on mobile | P0 |
| NUT-09 | Surprise me | P1 |
| NUT-10 | Name plaque and background choice | P1 |
| NUT-11 | Rudy first-visit hint | P2 |

## 8. Left to the builder

- Exact homepage 5-card layout.
- Exact shading blend modes and the light-colour tuning method.
- Sticker list fine-tuning (8 to 10 items).
- How the clay assets are produced (Blender render, commissioned art, or another pipeline), as long as they meet the consistency rules.
- Animation details: a small wobble when a part changes is welcome, within the Design Guide's motion rules.

## 9. Calls Claude made (please check)

- The part list, styles, default look and sticker list.
- The 3 beard colours are separate from the 6-colour palette.
- The passport certificate moves from 4 to 5 stamps, and existing certificate holders keep theirs.
- Nav placement after Photo Booth.
- Lucky Wheel challenge addition.
- Transparent background is PNG only.
