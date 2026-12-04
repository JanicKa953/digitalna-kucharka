---
version: 1
slug: "design-prototyp-html"
primary_target: "design/prototyp.html"
related_targets: []
---

# Surface: app shell prototype (knižnica, recept, varenie, pridanie, nákup)

Mode: Operate. Audience: Janka and her friend, phone in the kitchen, Mac for planning. Task: find a recipe by meal, cook from it, add new ones by hand or photo scan, send ingredients to the Google Sheets shopping list.

## Direction contract

THESIS: The category standard played straight, at the craft level of Paprika, Mela and Crouton: a calm recipe app where the meal filters, the recipe and cooking mode are instantly familiar. Refuses novelty for its own sake; the user chose the familiar path.

OWN-WORLD: White ground, black ink and black primary buttons, pastel pink (#f7c3d2, soft #fbe0e8) for the sidebar, selection, active filters, favourites and step badges, deeper rose (#d4577f) for hearts. Soft pinkish per-category tiles with a line icon stand in until a real food photo exists. Platform UI type (SF Pro / Segoe), bold large titles, pill buttons and filters, 12px corners.

STORY: She sees her recipes, taps a meal pill to filter, opens one, scales servings, adds ingredients to the shopping list, cooks step by step; adds a new recipe by photo, checks what the AI read (amber fields), saves.

FIRST VIEWPORT: Mobile: brand row, search field, horizontal meal pills, large title with count, 2-column photo-tile grid; bottom tab bar (Recepty, Obľúbené, Pridať, Nákup). Desktop: light sidebar with nav, meal filters with counts and a green Pridať recept button; recipe list column; open recipe on the right with photo area, title, Začať variť, ingredients beside steps.

FORM: canon (standing exit), seed:f30bb92d4f661570; Janka overrode the rolled hand by choosing "Klasický vzhľad receptovej appky" on the direction card. Signature interaction: cooking mode with large step text, segmented progress bar and screen kept awake; servings stepper recalculating quantities live.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
