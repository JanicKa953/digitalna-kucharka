# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: installable PWA in plain HTML/CSS/JS with no build step, served from `/docs` on GitHub Pages (public repo). One responsive codebase for iPhone and Mac, installable without app stores. Shared collection (Janka, 2026-12-04: "Chceme mať spoločnú zbierku receptov"): Firebase Auth (email + password, accounts created by Janka in the console) and Firestore with offline cache; config in `docs/firebase-config.js`, access limited by Firestore rules to the two emails. Without that config the app keeps data in IndexedDB on the device. AI scan (switched 2026-12-04 at Janka's request): Gemini `gemini-4-hydrogen` via Firebase AI Logic (Gemini Developer API, Spark plan), no key needed.

## Users

Two people: Janka and her friend. They cook at home and keep a shared personal recipe collection. Main scenes: the phone propped up in the kitchen while cooking (hands busy, glancing from a distance), and the Mac when browsing, planning and typing in new recipes.

## Product Purpose

A private digital cookbook ("Digitálna kuchárka") that replaces scattered screenshots, notes and paper recipes. Success: finding the right recipe for the meal in a few taps, cooking from it comfortably on a phone, and getting a new recipe in with minimal typing.

## Positioning

A personal cookbook for two, not a recipe discovery site: no feed, no ads, no public profiles. Recipes enter from the users' own sources, typed by hand or scanned from a photo of a page, card or screenshot and read by AI.

## Operating Context

- Cooking from a phone on the kitchen counter: large readable steps and quantities, screen kept awake, little precise tapping.
- Planning on the Mac: browsing by meal category, adding to favourites, sending ingredients to the shopping list.
- Sources of new recipes: cookbooks, handwritten cards, screenshots from social media and websites.

## Capabilities and Constraints

- Meal categories / filters: Raňajky, Obed, Večera, Desiata/Olovrant ("svačina"), Pečenie.
- Add a recipe manually (title, category, photo, servings, time, ingredients, steps).
- Add a recipe by AI scan from a photo/image: user takes or uploads a photo, AI extracts title, ingredients and steps, user reviews and corrects before saving.
- Portion scaling: change the number of servings and ingredient quantities recalculate.
- Favourites.
- Shopping list inside the app (no Google Sheets, Janka removed it 2026-12-04): add individual ingredients one at a time from a recipe or type items by hand; checking an item removes it from the list; a button empties the whole list.
- UI language: Slovak.
- Decided 2026-12-04: shared collection via Firebase; AI scan via Claude API with the users' own key.

## Brand Commitments

Standing preference (Janka, 2026-12-04): the classic, familiar recipe-app look, played straight: white ground, room for food photos, platform UI type. Colours: pastel pink and black (Janka, 2026-12-04). Craft bar: the best recipe apps in the category (Paprika, Mela, Crouton). No themed or folk-ornament worlds unless she asks.

## Evidence on Hand

No real recipes, photos or brand assets exist yet. Any recipes, photos or quantities in design work are illustrative placeholders and must be replaced with the users' own.

## Product Principles

1. The kitchen comes first: every recipe screen must be usable at arm's length with messy hands.
2. Getting a recipe in must be faster than screenshotting it; the scan is a draft the user confirms, never silently saved.
3. Two people, one collection: no social features, no accounts beyond what sharing needs.
4. Find by meal, not by search alone: the five categories are the primary way in.

## Accessibility & Inclusion

Large touch targets and high-contrast text for use at a distance in a kitchen; respects reduced motion.
