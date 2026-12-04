---
name: Digitálna kuchárka
description: A private cookbook for two, styled as a calm, familiar recipe app for the kitchen counter and the Mac.
colors:
  basil: "#1f7a4d"
  basil-ink: "#ffffff"
  basil-soft: "#e6f2eb"
  amber: "#8a5a00"
  amber-soft: "#fff4d8"
  danger: "#b42318"
  ink: "#1b1b19"
  ink-muted: "#696963"
  line: "#e7e6e2"
  surface: "#f3f3f0"
  sidebar: "#f7f7f5"
  paper: "#ffffff"
  tint-ranajky: "#fdf1d8"
  tint-obed: "#e4f1e6"
  tint-vecera: "#e9e9f6"
  tint-svacina: "#fbe6e3"
  tint-pecenie: "#f4eadc"
typography:
  cook-step:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(32px, 5vw, 42px)"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(28px, 4vw, 38px)"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "32px"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "22px"
    fontWeight: 750
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  title-small:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 650
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  body-large:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.5
  meta:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.5
  tab:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "11.5px"
    fontWeight: 600
    lineHeight: 1.5
rounded:
  sm: "8px"
  md: "10px"
  lg: "12px"
  full: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.basil}"
    textColor: "{colors.basil-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.full}"
    padding: "0 18px"
    height: "46px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.full}"
    padding: "0 18px"
    height: "46px"
  button-secondary-hover:
    backgroundColor: "{colors.line}"
  button-destructive:
    backgroundColor: "transparent"
    textColor: "{colors.danger}"
    typography: "{typography.body}"
    rounded: "{rounded.full}"
    padding: "0 4px"
    height: "46px"
  button-destructive-armed:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.basil-ink}"
    padding: "0 18px"
  button-favourite-on:
    backgroundColor: "{colors.basil-soft}"
    textColor: "{colors.basil}"
    rounded: "{rounded.full}"
  chip-filter:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "0 14px 0 11px"
    height: "38px"
  chip-filter-selected:
    backgroundColor: "{colors.basil}"
    textColor: "{colors.basil-ink}"
  search-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "42px"
  text-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "11px 12px"
  text-field-check:
    backgroundColor: "{colors.amber-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  recipe-tile-cover:
    rounded: "{rounded.lg}"
  sidebar-item-active:
    backgroundColor: "{colors.basil-soft}"
    textColor: "{colors.basil}"
    rounded: "{rounded.sm}"
    padding: "8px 10px"
  servings-stepper:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.basil}"
    rounded: "{rounded.full}"
    height: "40px"
  note:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.lg}"
    padding: "12px 14px"
---

# Design System: Digitálna kuchárka

## Overview

**Creative North Star: "The Counter-Top Cookbook"**

A calm, instantly familiar recipe app in the Paprika, Mela and Crouton family, played straight. White ground, warm grey surfaces, near-black ink and a single basil green that marks everything you can act on or have chosen. Nothing in the chrome competes with the recipe: the title, the quantities and the steps carry the screen, and the food photo (or, until one exists, a soft category tile with a line icon) carries the colour.

The system is built for two scenes. On the phone, propped up while cooking, text is large, targets are 44px or more, and controls are pills you can hit with a knuckle. On the Mac, the same pieces rearrange into a three-column library: sidebar, recipe list, open recipe. Density stays relaxed in both; the list is short and personal, not a feed.

Every colour comes as a light and dark pair through CSS `light-dark()`; the dark theme is a straight inversion onto charcoal with a lifted green, never a separate personality. Themed or folk-ornament treatments are out unless the owner asks for one.

**Key Characteristics:**
- One accent (basil green) for actions, selection, favourites and progress; amber only for "check this".
- Platform UI type (SF Pro / Segoe), bold large titles with slight negative tracking.
- Pills for everything pressable; 12px corners for containers and photos.
- Flat tonal layering; no card shadows.
- Line icons on a 24px grid, 1.8px stroke, round caps.
- Light and dark themes from the same token set.

## Colors

A white-and-warm-grey ground with one green voice and one amber warning.

### Primary
- **Basil Green** (`basil`): primary buttons, selected filter pills, active sidebar item, favourite hearts, step-number badges, the cooking progress segments, checkbox `accent-color`, the focus ring and the brand mark. Dark theme lifts it to `#3fb27a`.
- **Basil Ink** (`basil-ink`): text and icons sitting on a basil fill (white in light, deep green `#0c1f15` in dark).
- **Basil Wash** (`basil-soft`): the quiet selected state: active sidebar row, current list row, "Obľúbený" button when on, step-number badge ground, text selection, field focus halo.

### Secondary
- **Check Amber** (`amber`, `amber-soft`): reserved for uncertainty. Fields the AI scan was unsure of get an amber border on an amber wash with an amber flag line; the offline sync dot turns amber; the AI note icon is amber.

- **Delete Red** (`danger`): destructive actions only, currently "Zmazať recept" on the edit form. Red ink on no fill at rest (`#ff8a7a` in dark); a full red fill with white text once armed (dark fill `#c4321f`).

### Tertiary
- **Category tints** (`tint-ranajky` butter, `tint-obed` sage, `tint-vecera` lavender, `tint-svacina` blush, `tint-pecenie` biscuit): soft backgrounds for recipe covers and the detail hero when there is no photo yet, each carrying that meal's line glyph at about 55% ink.

### Neutral
- **Ink** (`ink`): titles, body text, quantities.
- **Muted Ink** (`ink-muted`): meta lines, counts, hints, placeholders, inactive tab labels, struck-through done items.
- **Hairline** (`line`): row dividers, the tab bar top border, the sidebar edge, field borders, and the hover fill for grey controls.
- **Surface Grey** (`surface`): secondary buttons, filter pills, search field, notes, option cards, the servings stepper.
- **Sidebar Grey** (`sidebar`): the desktop sidebar ground, one step off paper.
- **Paper** (`paper`): the page ground and text-field fill.

### Named Rules
**The One Green Rule.** Basil green is the only chromatic accent in the interface. If something is pressable-and-primary, selected, favourited or in progress, it is green; nothing else is.

**The Amber Means Check Rule.** Amber appears only where the person must verify something (an AI-read field, an estimate, an offline state). Never decorative, never a second accent.

**The Two-Tap Delete Rule.** Red is never a resting fill. A destructive action starts as red text; the first tap arms it (red fill, white text, label asks for confirmation), the second tap performs it.

**The Tints Are Placeholders Rule.** The five category tints exist to stand in for food photos. They never colour buttons, text, borders or navigation.

## Typography

**Display Font:** the platform display face (SF Pro Display on Apple, Segoe UI on Windows, Roboto elsewhere)
**Body Font:** the platform text face (SF Pro Text, Segoe UI, Roboto, Helvetica Neue, Arial)

**Character:** The face the device already speaks, so the app feels native on iPhone and Mac. Hierarchy comes from weight and size: headings are heavy (750 to 800) with -0.02em tracking and balanced wrapping; body stays at 16px/1.5.

### Hierarchy
- **Cook Step** (500, clamp 32 to 42px, 1.3): the single current step in cooking mode, readable at arm's length.
- **Display** (800, clamp 28 to 38px, 1.12): recipe title on the detail view.
- **Headline** (800, 32px, 1.12): screen titles ("Všetky recepty", "Nákupný zoznam"), paired with a muted count on the baseline.
- **Title** (750, 22px): section heads inside a recipe ("Suroviny", "Postup").
- **Title Small** (650, 16px, 1.25): recipe names in tiles and list rows.
- **Body Large** (400, 17px): recipe steps in the detail view.
- **Body** (400, 16px, 1.5): default text, buttons, inputs (16px keeps iOS from zooming).
- **Label** (600, 15px): filter pills, field labels, category line.
- **Meta** (400, 13.5 to 14px): time, category, counts, hints.
- **Tab** (600, 11.5px): bottom tab bar labels under their icons.

### Named Rules
**The Arm's Length Rule.** Anything read while cooking is at least 17px, and the cooking-mode step is at least 32px. Quantities are weight 650 with tabular numerals so columns line up.

**The Platform Voice Rule.** Use the system face stack; do not load a web font for UI or titles. This is the owner's standing choice for the familiar recipe-app look.

## Layout

Mobile first, single column with a 16px side gutter (respecting safe-area insets). The library is a brand row, a search field, a horizontally scrolling row of meal pills that bleeds to the screen edges, a large title with count, and a two-column tile grid (`auto-fill, minmax(150px, 1fr)`, 18px row gap, 12px column gap). A translucent bottom tab bar holds four destinations: Recepty, Obľúbené, Pridať, Nákup.

At 960px and up the app becomes three columns: a 236px sidebar, a 320 to 380px recipe list, and the open recipe filling the rest. Tiles collapse into list rows (76px square cover beside the title). The recipe detail puts ingredients and steps side by side at a 5:7 ratio with a 40px gap and 40px side padding. Full-width views (add, form, shopping) cap content at 820px.

Spacing runs on 4, 8, 12, 16, 24 and 40px, with 18px and 28px used for the looser gaps between tiles, steps and recipe sections. Lists separate items with hairlines and 11 to 12px vertical padding rather than boxes.

## Elevation & Depth

Flat. Depth comes from tonal steps (paper, sidebar grey, surface grey, hairline) and from the basil wash on selected rows. Cards and tiles carry no shadow.

### Shadow Vocabulary
- **Toast float** (`box-shadow: 0 6px 20px rgb(0 0 0 / .18)`): only on the dark pill toast that confirms an action, because it floats over content.

The bottom tab bar is the one translucent layer: paper at 92% with `backdrop-filter: saturate(1.6) blur(16px)` and a hairline top border.

### Named Rules
**The Flat Ground Rule.** Surfaces sit flat. Lift is reserved for things that float above the page (the toast); everything else separates by tone or hairline.

## Shapes

Two shapes do almost all the work. Anything you press is a full pill (999px): buttons, filter pills, the servings stepper, icon buttons, the toast, the cooking progress segments. Anything that holds content gets gently rounded corners: covers, notes, option cards and the scan preview at 12px; search and text fields, desktop list rows and source thumbnails at 10px; sidebar items and small desktop covers at 8px. Photo covers are 4:3 in the grid, square in the desktop list, 16:9 in the detail hero. Circles appear only for step-number badges and status dots.

### Named Rules
**The Pill-for-Touch Rule.** If it is a control, it is a pill; if it is content, it is a 12px card. Don't square off a button or pill-shape a container.

## Components

### Buttons
Soft and native, sized for a thumb.
- **Shape:** full pill (999px), minimum height 46px (60px in cooking mode), 18px horizontal padding, 8px gap to a 22px icon.
- **Primary:** basil fill with basil-ink text, weight 600. One per view: "Začať variť", "Uložiť recept", "Ďalší krok", "Pridať recept".
- **Hover / Focus:** primary darkens by mixing 12% black into the green; grey buttons step from surface to hairline grey. Focus everywhere is a 3px basil outline at 2px offset.
- **Secondary:** surface-grey fill, ink text. Used for Obľúbiť, Do nákupu, Upraviť, Zrušiť, Späť.
- **Toggle (favourite):** when on, basil wash fill, basil text and a filled heart.
- **Icon button:** 44px transparent circle, surface fill on hover; on a photo it gets a 88% paper backing.
- **Destructive:** transparent text button in delete red with a 4px side padding, left-aligned above the form bar. Armed state fills red with white text, widens to 18px padding and changes the label to a confirmation ("Naozaj zmazať? Ťukni znova").
- **Disabled:** 40% opacity.

### Chips
- **Style:** 38px pill, surface fill, 15px/600 label with an 18px category glyph.
- **State:** selected fills basil with basil-ink text; unselected hovers to hairline grey. The same chip doubles as the category picker in the recipe form.

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** category tint for covers, surface grey for notes, option cards and status bars.
- **Shadow Strategy:** none (see Elevation).
- **Border:** none; lists use hairline dividers.
- **Internal Padding:** 12 to 16px.

### Inputs / Fields
- **Style:** paper fill, 1px hairline border, 10px radius, 11px by 12px padding, 16px text. Labels above in 15px/600.
- **Search:** 42px tall, surface-grey fill, no border, leading search icon.
- **Focus:** border turns basil with a 3px basil-wash halo.
- **Needs checking:** amber border on amber wash, with an amber alert icon and a 13.5px/600 amber flag line below.

### Navigation
- **Mobile tab bar:** four equal columns, 22px line icon over an 11.5px/600 label, muted ink at rest, basil when current.
- **Desktop sidebar:** sidebar-grey ground with a hairline right edge; 15px rows with 20px icons, 8px radius, surface fill on hover, basil wash and basil text when current. Meal filters show a right-aligned muted count. A full-width basil pill "Pridať recept" sits at the bottom.

### Recipe Tile
A 4:3 cover (photo, or category tint with glyph) with the title below in Title Small and a muted meta line (category, minutes). A favourite shows as a small basil heart on a 30px translucent paper circle in the top-right corner. On desktop it becomes a row with a square cover; hover fills surface grey, the open recipe gets the basil wash.

### Servings Stepper
A 40px surface-grey pill with basil minus and plus buttons around a tabular "4 porcie" readout. Changing it recalculates every quantity live and shows a muted hint with the original yield.

### Cooking Mode
A full-screen paper layer: recipe name and close button, a segmented progress bar (5px pill segments, hairline grey turning basil as steps complete), directly under it a row with the basil "Krok 2 z 6" position on the left and the muted screen-awake notice, then the current step in Cook Step type as a top-aligned, full-width tap target with a muted 14px hint line beneath ("Ťukni kdekoľvek na text pre ďalší krok", dropped on the last step), and a 1:2 grid of Späť / Ďalší krok buttons at 60px. Tapping anywhere on the step advances; arrow keys and Escape work on desktop. The step text slides up 10px on entry (0.35s).

### Recipe Form
One form serves new, scanned and edited recipes; only the headline changes ("Nový recept", "Skontroluj sken", "Upraviť recept"). Editing adds the destructive delete button above a sticky form bar (Zrušiť secondary, Uložiť recept primary filling the remaining width).

### Recipe Header
Under the display title, a single muted 15px/600 meta line shows category (with its glyph) and time only. Servings live solely in the servings stepper.

### Step List and Ingredient List
Steps are numbered with 28px basil-wash circles carrying a basil numeral. Ingredients are rows of checkbox, bold tabular quantity and name, separated by hairlines; checked rows mute and strike through.

## Do's and Don'ts

### Do:
- **Do** keep basil green as the single accent for action, selection, favourites and progress.
- **Do** use amber only to ask the person to verify something.
- **Do** make every control a pill at least 44px tall, and every content container a 12px card.
- **Do** separate content with tone and hairlines, not shadows.
- **Do** use the platform system font stack with heavy, slightly tightened headings.
- **Do** set quantities in weight 650 with tabular numerals.
- **Do** define every colour as a `light-dark()` pair so both themes come from one token.
- **Do** use 24px-grid line icons with a 1.8px stroke and round caps.
- **Do** honour `prefers-reduced-motion` by removing transitions and animations.

### Don't:
- **Don't** use delete red as a resting fill or for anything but destructive actions; arm first, confirm on the second tap.
- **Don't** introduce a second accent colour or use the category tints on controls or text.
- **Don't** put shadows on cards, tiles or buttons.
- **Don't** load a decorative or web display font.
- **Don't** add themed or folk-ornament decoration; the look stays the classic recipe app unless the owner asks otherwise.
- **Don't** use emoji or text glyphs as icons, or small uppercase kicker labels above headings.
- **Don't** shrink anything read while cooking below 17px.
