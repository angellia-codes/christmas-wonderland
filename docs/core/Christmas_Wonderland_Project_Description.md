# 🎄 Christmas Wonderland

## A Little Place to Create Christmas Magic

**Project type:** Public-facing interactive Christmas web application\
**Core concept:** Create. Decorate. Capture. Download. Share.\
**Visual direction:** Cute 3D clay / soft-toy illustration\
**Audience:** Everyone / public users\
**Access model:** No account or registration required for the first
release

------------------------------------------------------------------------

## 1. Project Overview

Build a fun, interactive, and visually delightful Christmas-themed web
application called **Christmas Wonderland**.

Christmas Wonderland is a public creative playground where visitors can
explore Christmas activities, customize festive decorations, create
personalized artwork, take pictures, and download their creations.

The experience should feel like entering a magical Christmas world
filled with adorable 3D clay-style characters, colorful decorations,
cozy winter scenery, and playful interactions.

The application must work beautifully on desktop and mobile devices. The
first release should be client-side wherever practical, without
requiring user registration or a backend account system.

### Product promise

Visitors should leave with something they personally created, saved, and
can share.

------------------------------------------------------------------------

## 2. Visual Identity and Art Direction

The entire application must follow a consistent **cute 3D clay
illustration** aesthetic.

### Design style

-   Cute 3D clay and soft-toy illustrations.
-   Rounded shapes and smooth, tactile-looking surfaces.
-   Soft lighting, ambient occlusion, and gentle shadows.
-   Miniature Christmas village atmosphere.
-   Playful, colorful, cozy, and welcoming environment.
-   Friendly animated characters.
-   Rounded cards and tactile interactive controls.
-   A polished game-like experience rather than a generic website
    template.

### Color palette

  Color           Hex         Usage
  --------------- ----------- -------------------
  Christmas Red   `#E85D5D`   Primary
  Forest Green    `#39765A`   Secondary
  Warm Cream      `#FFF8ED`   Main background
  Golden Yellow   `#F5C66A`   Accent
  Pastel Pink     `#F5B9C8`   Supporting accent
  Snow White      `#FFFFFF`   Highlights
  Dark Brown      `#59443A`   Text

### Typography

-   **Primary:** Fredoka
-   **Secondary:** Nunito

Use rounded, friendly typography with clear hierarchy and strong
readability.

### Animation and effects

-   Gentle falling snowflakes.
-   Twinkling Christmas lights.
-   Subtle floating and bouncing animations.
-   Smooth hover, click, and page transitions.
-   Small celebratory effects when users complete an activity.
-   Optional background Christmas music with visible mute/unmute
    controls.

Avoid excessive motion and provide a way to mute sound. Respect
reduced-motion preferences and avoid animations that negatively affect
performance.

------------------------------------------------------------------------

## 3. Application Structure

Create one cohesive application with shared navigation, design language,
reusable components, and a shared creations gallery.

### Main navigation

1.  **Home** --- Christmas Wonderland landing page.
2.  **Tree Studio** --- Decorate a Christmas tree.
3.  **Cookie Studio** --- Decorate gingerbread cookies.
4.  **Card Studio** --- Create personalized Christmas cards.
5.  **Photo Booth** --- Take or upload festive photos.
6.  **My Creations** --- View and download saved creations.

The four creative studios should feel like different rooms in the same
Christmas world, not separate mini-websites.

------------------------------------------------------------------------

## 4. Homepage --- Christmas Wonderland

The homepage should feel like entering a magical miniature Christmas
village.

### Main elements

-   A beautiful 3D clay Christmas village illustration.

-   A large decorated Christmas tree.

-   Animated snowfall.

-   A friendly 3D clay reindeer mascot named **Rudy**.

-   A welcoming headline:

    > WELCOME TO CHRISTMAS WONDERLAND!

-   Supporting message:

    > The most wonderful time of the year is here. Let's make something
    > magical!

-   A prominent call-to-action button: **LET'S PLAY!**

-   Four activity cards:

    -   Decorate Your Christmas Tree.
    -   Gingerbread Cookie Studio.
    -   Christmas Card Creator.
    -   Christmas Photo Booth.

Each activity card should have its own 3D clay illustration, playful
hover effects, and clear navigation.

### Rudy --- the mascot

Rudy is a cute, friendly 3D clay reindeer who welcomes visitors, gives
short activity hints, and celebrates when users complete activities.

Keep Rudy's appearance consistent throughout the application. Use the
mascot to add personality without obstructing the creative workspace.

------------------------------------------------------------------------

## 5. Core Features

### Feature 01 --- Christmas Tree Studio 🎄

Build an interactive Christmas tree decorating experience.

#### User capabilities

-   Start with an undecorated Christmas tree.
-   Drag and drop ornaments onto the tree.
-   Choose baubles, stars, ribbons, candy canes, bells, and other
    decorations.
-   Select decoration colors.
-   Add Christmas lights and toggle them on or off.
-   Choose different tree styles or colors.
-   Add a star or angel to the top.
-   Add a personalized name tag or greeting.
-   Move, resize, rotate, and remove decorations.
-   Undo and redo actions.
-   Reset the design.
-   Preview the finished tree.
-   Download the final creation as a high-quality PNG.

#### Editor layout

-   Main canvas in the center.
-   Decoration library in a side panel on desktop.
-   Decoration library in a bottom drawer or horizontal tray on mobile.
-   Clear controls for undo, redo, reset, preview, and download.
-   Touch-friendly drag-and-drop interactions.

### Feature 02 --- Gingerbread Cookie Studio 🍪

Build a playful gingerbread decorating studio.

#### Cookie shapes

-   Gingerbread Man.
-   Gingerbread Woman.
-   Gingerbread House.
-   Christmas Tree Cookie.
-   Star Cookie.
-   Snowman Cookie.

#### Decoration capabilities

-   Select icing colors.
-   Add icing patterns.
-   Add eyes, smiles, buttons, and accessories.
-   Add candy, sprinkles, and chocolate decorations.
-   Drag and drop decorations.
-   Resize, rotate, and reposition decorations.
-   Undo and redo.
-   Remove individual decorations.
-   Reset the design.
-   Preview and download the finished cookie as PNG.

Cookies should have a cute 3D clay-inspired appearance. Make the editing
experience easy for first-time users.

### Feature 03 --- Christmas Card Creator 💌

Build a customizable digital Christmas card studio.

#### User capabilities

-   Choose from multiple Christmas card templates.
-   Choose background designs and colors.
-   Add personalized greeting text.
-   Edit recipient and sender names.
-   Customize font styles, sizes, and colors.
-   Add Christmas stickers and illustrations.
-   Add snowflakes, stars, trees, presents, and decorative elements.
-   Move, resize, and arrange objects.
-   Preview the completed card.
-   Download as PNG or PDF.

#### Suggested greeting templates

-   Merry Christmas!
-   Wishing You a Magical Christmas.
-   May Your Holidays Be Filled With Joy.
-   Sending Love and Warm Wishes.
-   Have Yourself a Merry Little Christmas.

Provide sensible default templates so users can create a card quickly,
while still allowing full customization.

### Feature 04 --- Christmas Photo Booth 📸

Create an interactive Christmas photo booth.

#### Photo input

-   Access the device webcam.
-   Upload an existing photo.
-   Switch between front and rear cameras where supported.

#### Photo booth functionality

-   Live camera preview.
-   Countdown timer: 3, 2, 1.
-   Capture photo.
-   Retake photo.
-   Add Christmas photo frames.
-   Add Santa hats, reindeer antlers, Christmas glasses, and other
    festive props.
-   Add Christmas-themed stickers.
-   Add customizable text.
-   Choose different photo layouts:
    -   Single photo.
    -   Polaroid.
    -   Two-photo strip.
    -   Four-photo collage.
-   Download the finished photo as PNG or JPEG.

Ask for camera permission only after the user chooses to activate the
camera. Always provide an upload option for users who do not want to use
a camera. Explain permission errors clearly and handle unsupported
devices gracefully.

### Feature 05 --- My Creations 🎁

Create a personal gallery where users can view their finished creations.

#### Gallery content

-   Christmas tree designs.
-   Gingerbread cookies.
-   Christmas cards.
-   Photo booth pictures.

#### Gallery functionality

-   Display creations as visual cards.
-   Preview individual creations.
-   Download individual files.
-   Delete saved creations.
-   Create a Christmas memory collage.

Use browser LocalStorage or IndexedDB to save creations locally without
requiring accounts.

Explain that locally saved creations are stored on the user's device and
may not transfer between devices or browsers. Handle storage limits and
provide helpful messages if saving fails.

------------------------------------------------------------------------

## 6. Additional Interactive Features

Develop these after the four main creative studios and gallery are
working reliably.

### A. Mystery Christmas Gift 🎁

A clickable 3D present that reveals a random surprise, such as:

-   Christmas wishes.
-   Funny messages.
-   Festive surprises.
-   Small creative challenges.

### B. Shake the Snow Globe ❄️

An interactive snow globe featuring:

-   A miniature Christmas village.
-   Falling snow particles.
-   Shake or click interaction.
-   Smooth snow animation.

### C. Christmas Lucky Wheel 🎡

A colorful spinning wheel with random Christmas challenges.

Example challenges:

-   Decorate a pink Christmas tree.
-   Create a funny gingerbread face.
-   Take a silly Santa picture.
-   Write a Christmas wish.
-   Send someone a Christmas card.

### D. Christmas Passport ⭐

Create a simple achievement system. Users receive digital stamps after
completing each activity:

-   **Tree Master** --- Decorated a Christmas tree.
-   **Cookie Artist** --- Created a gingerbread cookie.
-   **Christmas Writer** --- Designed a Christmas card.
-   **Santa's Photographer** --- Captured a Christmas photo.

Completing all four activities unlocks a special Christmas certificate.
Store progress locally.

------------------------------------------------------------------------

## 7. Technical Requirements

### Recommended technology stack

  Technology                 Purpose
  -------------------------- ----------------------------
  Next.js                    Application framework
  React                      Component-based UI
  TypeScript                 Type safety
  Tailwind CSS               Styling
  Framer Motion              Animations
  Konva.js / React Konva     Interactive canvas
  Lucide React               UI icons
  Canvas API                 Image rendering and export
  LocalStorage / IndexedDB   Local data persistence

Use current stable, compatible versions and keep dependencies focused.
Choose the simplest suitable implementation for each feature rather than
adding libraries unnecessarily.

### Suggested project structure

``` text
/app
  /page.tsx
  /tree-studio
  /cookie-studio
  /card-studio
  /photo-booth
  /my-creations

/components
  /navigation
  /footer
  /activity-cards
  /snowfall
  /rudy
  /buttons
  /modals
  /canvas-editor

/features
  /christmas-tree
  /gingerbread
  /christmas-card
  /photo-booth
  /gallery
  /christmas-passport

/assets
  /illustrations
  /decorations
  /characters
  /backgrounds
  /photo-frames

/lib
  /image-export
  /local-storage
  /canvas-utilities
  /download-utilities

/types
```

Adapt this structure to the framework's conventions. Keep feature logic,
reusable UI, assets, and utilities organized and maintainable.

### Important technical considerations

1.  All core activities must work without user registration.
2.  The application must be responsive and mobile-first.
3.  Support mouse, keyboard where practical, and touch interactions.
4.  All creations must be downloadable directly to the user's device.
5.  Exported images must contain only the artwork, not website UI
    elements.
6.  Support high-resolution image exports.
7.  Preserve transparency where appropriate.
8.  Handle camera permissions gracefully.
9.  Optimize illustrations and animations for fast loading.
10. Ensure interactive elements provide clear feedback.
11. Provide empty, loading, success, and error states.
12. Make the application accessible with readable contrast, labels, and
    keyboard-friendly controls where practical.

### Export quality

Render downloads from the actual artwork/canvas composition, not by
taking screenshots of the website interface. Provide clean PNG/JPEG
exports and PDF export for Christmas cards. Ensure text, images, and
decorations are correctly positioned in the exported result.

------------------------------------------------------------------------

## 8. User Experience Flow

The ideal visitor journey:

1.  User visits Christmas Wonderland.
2.  User enters the magical Christmas homepage.
3.  User chooses one of four creative activities.
4.  User customizes their creation.
5.  User previews the finished artwork.
6.  User downloads the creation.
7.  The creation can be saved in My Creations.
8.  User collects achievement stamps through the Christmas Passport.
9.  User shares their Christmas creations with friends and family.

Every step should be intuitive and enjoyable, even for users who have
never used a creative editing application.

------------------------------------------------------------------------

## 9. Development Roadmap

Build the application incrementally. Complete and test each phase before
moving to the next.

### Phase 1 --- Foundation

-   Project setup.
-   Design system and reusable components.
-   Responsive homepage.
-   Navigation.
-   Christmas visual assets.
-   Snowfall animation.
-   Rudy mascot integration.

**Completion criteria:** The application runs successfully, the homepage
is polished, and navigation works across desktop and mobile.

### Phase 2 --- Creative Studios

-   Christmas Tree Studio.
-   Gingerbread Studio.
-   Christmas Card Creator.
-   Christmas Photo Booth.

**Completion criteria:** Each studio supports its core editing
interactions, preview, reset, and working downloads.

### Phase 3 --- Personal Gallery

-   My Creations.
-   Local persistence.
-   Download functionality.
-   Memory collage.

**Completion criteria:** Users can save, revisit, preview, download, and
delete their creations locally.

### Phase 4 --- Gamification

-   Christmas Passport.
-   Achievement stamps.
-   Mystery Christmas Gift.
-   Lucky Wheel.
-   Snow Globe.

**Completion criteria:** Activities and achievements work consistently
and progress persists locally.

### Phase 5 --- Final Polish

-   Responsive testing.
-   Performance optimization.
-   Animation refinement.
-   Accessibility checks.
-   Cross-browser testing.
-   Error handling and download testing.

**Completion criteria:** The application is stable, visually consistent,
and ready for public use.

------------------------------------------------------------------------

## 10. Quality Expectations

The final application should feel like a professionally designed
interactive Christmas game, not a generic website template.

Prioritize:

-   Beautiful and consistent visual design.
-   Fully functional creative tools.
-   Smooth and intuitive interactions.
-   Cute and recognizable 3D clay aesthetics.
-   Excellent mobile experience.
-   Reliable image downloads.
-   Fast performance.
-   Clear feedback and helpful error states.

Do not use placeholder buttons or non-functional interactions in
completed features.

Do not sacrifice functionality for visual appearance. If a feature has
not been implemented, clearly label it as coming soon rather than
presenting a non-functional interface.

Use consistent, original or properly licensed visual assets. Do not rely
on random mismatched images that break the visual identity.

------------------------------------------------------------------------

## 11. Final Product Vision

Christmas Wonderland should become a little digital Christmas
destination where anyone can have fun, express creativity, and make
personalized Christmas memories.

The experience should make visitors feel like children again, playing in
a magical Christmas village.

### Brand tagline

**Create. Decorate. Capture. Share.**

### Closing message

**"Christmas is more magical when you create it yourself. ❤️"**

------------------------------------------------------------------------

## 12. Instructions for Claude

Act as a senior full-stack developer, UI/UX designer, and creative
technologist.

Use this document as the master product brief for the project.

Before implementation:

1.  Review the complete requirements.
2.  Propose a practical architecture and implementation plan.
3.  Identify any technical risks, especially around canvas editing,
    touch interactions, webcam access, and image exports.
4.  Establish the design system and reusable components.
5.  Keep the code modular, typed, and maintainable.

During implementation:

-   Work phase by phase.
-   Build real, functional features rather than static mockups.
-   Test the application after each major feature.
-   Keep desktop and mobile experiences in mind.
-   Reuse shared components and design tokens.
-   Explain important implementation decisions briefly.
-   Do not move to the next phase until the current phase works.

### First task

Start with **Phase 1 --- Foundation**.

Build the project setup, design system, responsive homepage, navigation,
Christmas village atmosphere, snowfall animation, and Rudy mascot
integration.

Focus on achieving a polished, beautiful, cute 3D clay illustration
aesthetic. Ensure the application runs successfully before moving to the
next phase.
