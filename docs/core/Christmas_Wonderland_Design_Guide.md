# Christmas Wonderland --- Design Guide

**Document version:** 1.0\
**Product:** Christmas Wonderland\
**Design direction:** Cute 3D clay / soft-toy Christmas world\
**Audience:** General public\
**Design principle:** Magical, playful, tactile, intuitive, and cohesive

------------------------------------------------------------------------

## 1. Design Vision

Christmas Wonderland should feel like stepping into a tiny, magical
Christmas village made of soft clay toys. It should be warm and
inviting, with friendly characters, rounded objects, cozy lighting, and
simple creative tools.

The interface should combine: - The delight and discovery of a casual
game. - The clarity of a modern creative application. - The warmth of a
handmade Christmas keepsake.

**The experience should feel playful, not childish; polished, not
corporate; festive, not visually overwhelming.**

### Brand tagline

**Create. Decorate. Capture. Share.**

### Brand personality

-   Warm and welcoming.
-   Playful and imaginative.
-   Friendly and encouraging.
-   Cozy and nostalgic.
-   Creative and inclusive.

## 2. Art Direction

### Core visual style

Use a consistent 3D clay / soft-toy illustration style.

Visual characteristics: - Rounded silhouettes and soft bevels. -
Slightly imperfect handmade forms. - Matte or softly satin clay
materials. - Gentle ambient occlusion and soft contact shadows. - Warm
studio lighting. - Saturated but balanced Christmas colors. - Simple,
expressive character faces. - Miniature diorama-like environments.

Avoid: - Photorealistic stock photography mixed with clay art. - Thin,
sharp, overly technical visual elements. - Excessive gradients and
glassmorphism. - Inconsistent illustration styles. - Overly busy
backgrounds behind editing controls. - Random emoji as a substitute for
finished visual assets.

### Asset consistency

All major assets should look as though they belong to the same miniature
world: - Rudy the reindeer. - Christmas trees. - Ornaments and
ribbons. - Gingerbread characters and houses. - Presents and candy. -
Snow-covered houses and village scenery. - Photo props and frames.

Keep character proportions, material treatment, lighting direction,
shadow softness, and camera perspective consistent.

## 3. Color System

### Core palette

  Token             Hex         Recommended use
  ----------------- ----------- ---------------------------------------
  `christmas-red`   `#E85D5D`   Primary actions, festive highlights
  `forest-green`    `#39765A`   Secondary actions, navigation accents
  `warm-cream`      `#FFF8ED`   Main page background
  `golden-yellow`   `#F5C66A`   Highlights, stars, rewards
  `pastel-pink`     `#F5B9C8`   Supporting accents
  `snow-white`      `#FFFFFF`   Cards, canvas surfaces, highlights
  `dark-brown`      `#59443A`   Primary text and outlines

### Suggested supporting colors

  Token           Hex         Use
  --------------- ----------- --------------------------
  `soft-mint`     `#B9D8C3`   Soft secondary surfaces
  `ice-blue`      `#C9E4F2`   Snow and winter accents
  `gingerbread`   `#B9784F`   Cookie bases
  `deep-berry`    `#9F3F50`   Small decorative accents
  `muted-brown`   `#8A7568`   Secondary text

### Color usage rules

-   Use warm cream as the primary page background.
-   Use white or very light cream for content cards and editor panels.
-   Reserve Christmas red for primary actions and important festive
    moments.
-   Use forest green for secondary actions and navigation accents.
-   Use gold sparingly for stars, rewards, and special highlights.
-   Use dark brown instead of pure black for most text.
-   Maintain readable contrast; decorative colors must not compromise
    usability.
-   Do not use every palette color at equal intensity in one view.

## 4. Typography

### Typeface pairing

-   **Display and headings:** Fredoka
-   **Body and interface:** Nunito

### Typography guidance

-   Use rounded, friendly headings.
-   Keep body text simple and highly readable.
-   Use clear hierarchy between page title, section title, labels, and
    helper text.
-   Avoid long all-caps paragraphs.
-   Use all caps selectively for short decorative labels or
    campaign-style headlines.
-   Ensure text remains readable on mobile.

### Suggested type scale

  Style                Desktop suggestion   Mobile suggestion
  ------------------ -------------------- -------------------
  Hero heading                  48--64 px           34--42 px
  Page heading                  36--44 px           28--34 px
  Section heading               24--30 px           22--26 px
  Card heading                  18--22 px           18--20 px
  Body                              16 px               16 px
  Helper / caption              13--14 px           13--14 px
  Button                        15--17 px           15--17 px

Treat these as starting values; use responsive scaling and avoid
oversized text that crowds the layout.

## 5. Shape, Depth, and Surface Language

### Shape language

-   Prefer rounded rectangles and pill-shaped controls.
-   Use soft corners on cards, panels, modals, and buttons.
-   Use rounded decorative silhouettes.
-   Keep editor controls more restrained than the illustrations.

### Suggested corner radii

  Component             Radius
  ---------------- -----------
  Small controls     10--14 px
  Buttons            14--20 px
  Cards              20--28 px
  Large panels       24--32 px
  Pills                 999 px

### Shadows and depth

Use soft, diffuse shadows to create a gentle layered feel.

-   Cards: subtle shadow and light border.
-   Floating controls: slightly stronger shadow.
-   Decorative 3D objects: soft contact shadows.
-   Modals: clear separation from the background.

Avoid harsh black shadows, excessive glow, and too many nested layers.

## 6. Layout and Navigation

### Global layout

-   Use a centered responsive content container.
-   Keep page navigation consistent across all studios.
-   Make the main activity obvious on every page.
-   Provide a clear route back to Home.
-   Use consistent spacing and alignment.
-   Keep the creative canvas visually dominant.

### Homepage composition

Recommended hierarchy:

1.  Header with logo, navigation, and optional sound control.
2.  Hero section with Christmas village artwork.
3.  Main heading and short supporting message.
4.  Primary CTA: **Let's Play!**
5.  Four large activity cards.
6.  Optional seasonal message or feature section.
7.  Footer with a short brand sign-off.

The hero should feel like a scene from the Christmas village, but the
activity entry points must remain immediately understandable.

### Activity cards

Each card should include: - A distinct clay illustration. - Activity
name. - One short description. - A clear action affordance. - A
consistent hover/focus response.

Do not rely on color alone to distinguish activities.

### Responsive behavior

**Desktop** - Full navigation visible. - Activity cards in a balanced
grid. - Editor tools in a side panel beside the canvas.

**Tablet** - Condensed navigation. - Two-column card grid where
appropriate. - Editor panels may become collapsible.

**Mobile** - Compact header and accessible navigation menu. - Activity
cards in a single column or swipe-friendly layout. - Canvas takes
priority. - Tool libraries appear in a bottom drawer or horizontal
tray. - Controls must have comfortable touch targets. - Avoid requiring
precise drag gestures when a tap-to-add alternative is possible.

## 7. Component Design

### Buttons

**Primary button** - Christmas red fill. - White text. - Rounded
shape. - Soft shadow. - Clear hover, pressed, focus, and disabled
states.

**Secondary button** - Forest green or white/cream surface. - Strong
readable label. - Less visual emphasis than primary action.

**Tertiary action** - Text or subtle icon button. - Use for low-priority
actions such as help or secondary navigation.

Buttons should have clear action labels such as "Download PNG", "Add
Decoration", or "Take Photo" rather than vague labels such as "Go".

### Cards and panels

-   White or warm-cream surface.
-   Rounded corners.
-   Subtle border or shadow.
-   Consistent internal padding.
-   Clear title and description hierarchy.

### Modals and dialogs

Use for: - Confirming destructive reset/delete actions. - Previewing a
completed creation. - Explaining camera permission or errors. -
Confirming a successful save or export where needed.

Keep dialogs concise, focused, and easy to dismiss.

### Editor controls

Use consistent icons and labels for: - Undo. - Redo. - Reset. -
Delete. - Rotate. - Resize. - Preview. - Download.

Provide tooltips or visible labels where an icon's meaning may be
unclear.

## 8. Studio-Specific Design Guidance

### 8.1 Christmas Tree Studio

**Mood:** A cozy ornament workshop.

Composition: - Large tree canvas as the visual focal point. - Decoration
library grouped by type. - Clear selected-object controls. - Small color
palette. - Visible undo, redo, reset, preview, and download actions.

Decoration categories: - Baubles. - Stars and toppers. - Ribbons. -
Candy canes. - Bells. - Lights. - Extra festive accessories.

Interaction guidance: - Show a clear visual preview before an ornament
is placed. - Highlight the selected decoration. - Support tap-to-add as
well as drag-and-drop. - Make deletion and reset understandable. - Keep
ornaments easy to select on touch screens.

### 8.2 Gingerbread Cookie Studio

**Mood:** A playful Christmas bakery.

Composition: - Cookie centered on a clean baking-paper or warm cream
surface. - Decoration and icing tools grouped around the canvas. - Color
swatches large enough to tap. - Decoration categories easy to browse.

Visual guidance: - Cookie bases should look like soft baked
gingerbread. - Icing should look raised and slightly glossy. - Candy and
sprinkles should have tactile depth. - Maintain consistent lighting and
scale across decorations.

### 8.3 Christmas Card Creator

**Mood:** A handmade greeting-card workshop.

Composition: - Card preview as the main focus. - Template selection
panel. - Text editing controls. - Sticker and decoration library. -
Clear preview and export actions.

Visual guidance: - Offer several distinct but cohesive templates. - Keep
greeting text legible against backgrounds. - Provide safe margins so
text is not clipped in exports. - Make recipient and sender fields
optional. - Include a quick-create path for users who want to finish a
card in under a minute.

### 8.4 Christmas Photo Booth

**Mood:** A festive photo corner in the village.

Composition: - Large camera or uploaded-photo preview. - Easy-to-find
camera/upload switch. - Props and frames in a browsable tray. -
Prominent capture button. - Clear retake and download actions.

Visual guidance: - Frames should not obscure faces. - Props should be
easy to move and resize. - Countdown should be large and readable. -
Provide a friendly camera-permission explanation. - Always offer photo
upload as an alternative to webcam use.

### 8.5 My Creations

**Mood:** A personal Christmas keepsake shelf.

Composition: - Grid of saved artwork previews. - Small category
labels. - Clear preview, download, and delete actions. - Friendly empty
state encouraging users to create their first item.

Do not imply cloud backup. Explain that saved items are local to the
current browser/device.

## 9. Mascot Guide --- Rudy the Reindeer

Rudy is the recognizable character of Christmas Wonderland.

### Character personality

-   Friendly.
-   Curious.
-   Cheerful.
-   Encouraging.
-   A little mischievous, but never distracting.

### Visual direction

-   Cute rounded reindeer proportions.
-   Soft brown clay body.
-   Small antlers.
-   Warm expressive eyes.
-   Rounded red nose.
-   Optional small scarf in a brand color.

### Usage

Rudy may: - Welcome visitors on the homepage. - Offer short hints in
studios. - Celebrate completed activities. - Appear in empty states and
friendly error messages.

Keep Rudy's proportions, colors, face, and materials consistent. Do not
use the mascot as a substitute for clear interface instructions.

## 10. Motion and Interaction

### Motion principles

-   Motion should communicate feedback, not create noise.
-   Use short, smooth transitions for menus, cards, and controls.
-   Use gentle looping animation for environmental details.
-   Reserve bigger celebrations for meaningful milestones.
-   Respect reduced-motion settings.

### Suggested motion patterns

  Interaction            Motion
  ---------------------- -------------------------------------
  Activity card hover    Slight lift and gentle scale
  Button press           Small compression
  Decoration added       Soft pop-in
  Decoration selected    Subtle outline or handles
  Save completed         Small success animation
  Achievement unlocked   Brief celebratory sparkle
  Snowfall               Slow, low-contrast ambient movement
  Rudy greeting          Gentle wave or bounce

Avoid motion that interferes with canvas precision or causes layout
shifts.

## 11. Iconography and Illustration

-   Use Lucide icons for functional interface actions.
-   Use custom clay illustrations for the main activity cards and
    decorative assets.
-   Keep functional icons visually simple and consistent.
-   Do not mix multiple icon families.
-   Avoid using emoji as the primary visual identity for important
    activity illustrations.

Illustrations should be optimized for web delivery. Prefer transparent
backgrounds for reusable objects where appropriate.

## 12. Accessibility and Usability

-   Maintain readable text contrast.
-   Provide visible keyboard focus states.
-   Give icon-only buttons accessible labels.
-   Use semantic headings and form labels.
-   Ensure controls are large enough for touch.
-   Do not rely on drag-and-drop alone; provide tap/click alternatives.
-   Provide text feedback for save, export, and camera states.
-   Respect reduced-motion preferences.
-   Ensure the interface remains understandable without sound.

## 13. Asset Production Checklist

Create or source a consistent asset library.

### Brand and environment

-   Christmas Wonderland logo/wordmark.
-   Rudy character and a small set of expressions/poses.
-   Snowy village hero background.
-   Snow and sparkle effects.
-   Cozy decorative environment elements.

### Tree Studio

-   Several tree bases.
-   Baubles in multiple colors.
-   Stars and toppers.
-   Ribbons and bows.
-   Candy canes.
-   Bells.
-   Light strings.
-   Decorative extras.

### Cookie Studio

-   Gingerbread person bases.
-   Gingerbread house base.
-   Tree, star, and snowman cookie bases.
-   Icing patterns.
-   Eyes, mouths, buttons.
-   Candy, sprinkles, and accessories.

### Card Studio

-   Card templates.
-   Background patterns.
-   Seasonal borders.
-   Trees, stars, gifts, snowflakes, and holly stickers.

### Photo Booth

-   Photo frames.
-   Polaroid frame.
-   Photo-strip layouts.
-   Santa hats.
-   Reindeer antlers.
-   Festive glasses.
-   Seasonal props and stickers.

All assets should have consistent lighting, material, camera angle, and
export quality. Use original, commissioned, or properly licensed assets.

## 14. Design Quality Checklist

Before considering a page complete, verify:

-   [ ] The page follows the established color and typography system.
-   [ ] The page uses the same clay illustration language.
-   [ ] The main action is obvious.
-   [ ] Text is readable and properly spaced.
-   [ ] Cards, buttons, and panels use consistent shapes.
-   [ ] Desktop and mobile layouts are both usable.
-   [ ] Interactive controls have hover, focus, pressed, and disabled
    states where relevant.
-   [ ] Motion is subtle and respects reduced-motion settings.
-   [ ] No decorative asset blocks important content.
-   [ ] Empty, loading, success, and error states are designed.
-   [ ] The page feels like part of the same Christmas Wonderland world.

------------------------------------------------------------------------

## 15. Instructions for the Design and Implementation Agent

Use this guide as the source of truth for visual direction and
interaction design.

Before building each page: 1. Review the relevant product requirements.
2. Apply the shared design tokens and component patterns. 3. Confirm the
page's primary user task. 4. Design desktop and mobile behavior
together. 5. Identify required visual assets and reuse established
styles.

During implementation: - Maintain visual consistency across every
studio. - Prefer reusable components over one-off styling. - Do not
introduce unrelated colors, fonts, or illustration styles. - Keep
creative canvases uncluttered. - Make controls understandable to
non-technical visitors. - Test actual interactions, not only static
appearance.

**The final result should feel like one beautifully crafted, interactive
3D clay Christmas world.**
