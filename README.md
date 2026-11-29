# Taqdeer Enterprise — HTML, CSS & JavaScript

A minimal, responsive informational catalogue for Taqdeer Enterprise, Gandhidham, Gujarat.

## Files
- `index.html` — public customer website
- `admin.html` — separate product and business information admin page
- `css/styles.css` — shared site styling
- `css/admin.css` — admin styling
- `js/data.js` — starter catalogue and localStorage data layer
- `js/site.js` — public product filtering and rendering
- `js/admin.js` — admin CRUD and contact settings

## Run
You can open `index.html` directly in a browser, or use VS Code Live Server for a better development workflow.

## Admin demo
Open `admin.html`. This starter static version does not include a login screen. Protect the admin page before publishing it publicly.

## Important data limitation
This is a plain HTML/CSS/JavaScript static website. Product and contact changes are saved in the current browser's `localStorage`. They will appear on the customer page in the same browser, but they will NOT automatically sync to other devices or browsers. For shared live catalogue management, connect a backend such as Firebase/Supabase or deploy a small API. Do not rely on client-side-only admin controls as production security.

## Design
- Colours: burgundy, warm cream, charcoal
- Typography: Lato throughout (weights 400–900)
- Product catalogue: compact four-column desktop grid, three-column tablet grid and two-column mobile grid
- Clean white product cards with 4:3 images, subtle category labels and restrained hover states
- Sticky white navigation with centered links and a Gandhidham location pill
- Fluid full-width layout, responsive product grid and mobile navigation


Brand assets: `assets/taqdeer-mark.png` is the refined logo emblem used in the website header/footer and admin header. `assets/favicon.png` and `assets/favicon.ico` are used as browser/app icons.


## Typography
The customer website and admin panel use **Lato** throughout, with font weights from 400 to 900. Lato is loaded from Google Fonts; the site falls back to Arial if the font service is unavailable.

## Homepage
The homepage now includes a brand-led hero, clickable product category tiles, a featured product row driven by the admin `featured` setting, the complete searchable catalogue, an About section, factual business highlights, and the Google Maps office section. Category tiles jump to the catalogue and preselect the matching category.
