# Tawod Property Management

An independent Arabic/English property management, operations and maintenance website. This is a third service experience, separate from the existing contracting and maintenance sites.

## Local development

Run `npm ci`, then `npm run dev` in this directory. Build with `npm run build`; review with `npm run typecheck && npm test`.

## Isolation

- Deploy this directory as its own Vercel project, with `sites/property-management` as the root directory.
- Suggested custom hostname: `fm.tawodco.com`. No parent-site navigation, footer, scripts, styles, routes or analytics are imported.
- The parent TypeScript project and legacy HTML exporter explicitly exclude `sites`.
- Existing public pages are not changed or cross-linked.
- `SITE_URL` controls canonical, sharing and sitemap origins.
- Indexing stays off unless `SITE_INDEXABLE=true` is deliberately configured for the approved live custom domain.

## Enquiry flow

The three-step enquiry collects the unit count, letting status, optional occupied/vacant counts, agreement status and management priorities, then prepares a property-specific WhatsApp message for 0533152133. The visitor reviews the message and sends it in WhatsApp. It does not claim a server-side lead was saved or delivered. No third-party analytics or advertising tags are active.

The namespaced `tawod-property-action` browser event is an integration point for a later independent measurement setup. It reports contact clicks and a prepared summary, not a qualified lead or signed contract. No personal form details are included in those events.

## Content

The stylised property scene does not represent a client property; the example report is labelled illustrative. No client contracts, case-study outcomes, star ratings, operating hours, licences or response-time guarantees are invented. Operating scope, specialist work, coverage, materials and parts are agreed for each property.

The established Tawod contact number and brand assets were used; re-confirm any dedicated sales routing before the campaign launches. The approved service scope covers marketing and leasing, tenancy agreements and renewals, rent collection follow-up, tenant care and handovers, operations, maintenance and owner reporting. The management contract defines authority, collection arrangements, fees and extra costs. No accreditation, fixed commission, guaranteed occupancy or rental return is claimed. The website remains a marketing/enquiry site; it does not take rent payments or provide an owner portal.

## Typography and property scene

Arabic headings use Alexandria; Arabic body text uses Noto Sans Arabic; English uses Inter. All fonts are served locally, with their notices in `licenses/`. The Arabic body font is subsetted and its width is fixed to limit download size. Text sizes, spacing and navigation adapt to mobile, tablet and desktop layouts.

The original isometric SVG building uses CSS perspective, a slow float, subtle mouse tilt and service connectors. Blue sky, soft clouds, a distant neighbourhood and landscaped ground sit inside the scene while the page stays white. A Saudi flag, served locally with its source notice in `licenses/SAUDI-FLAG-SOURCE.md`, is mounted on the low-rise wing with separate cloth shading and gentle CSS motion.

Six keyboard-accessible service points cycle every three seconds, including after pointer selection. Brand-specific summaries use a light Saudi voice in Arabic and equivalent English copy. A shared panel reserves the tallest service summary's natural height to avoid layout jumps. Keyboard focus pauses automatic selection for reading and link access. Motion and cycling stop offscreen or in a hidden tab, and `prefers-reduced-motion` disables animation and automatic selection. The visual scene caption and pause button were removed at the owner's request. No WebGL, third-party scene library or external font request is required.

Subtle glass reflections and a travelling service signal add depth to the scene and pause with it. Copper accents, card hover details, FAQ state styling and direct scope links refine the rest of the experience. A non-interactive header line shows reading progress. Intersection-based reveals only mark content below the viewport after hydration; keyboard focus, reduced motion and printing always reveal the content. Without JavaScript, all server-rendered content remains visible. These effects use native browser APIs and no external dependency.

The property-type selector includes original SVG miniatures for residential, commercial and portfolio scenarios, with direct links that preselect the enquiry type. Its three views share their maximum natural height. The illustrative owner report has four manually selected topics with keyboard support and a stable detail panel; it explains report fields without using invented figures or implying a live owner portal. The main building includes the Tawod mark and background palms, and the four-step process uses coordinated marker cards. All new artwork is served locally or rendered as inline SVG.

The main scene's four courtyard trees and two background plantings use detailed date-palm prototypes with feathered fronds, bark and small date clusters. SVG `use` instances share each layer's geometry. The building sign uses the original brand image as an alpha contour, removes its white paper and inner voids, and adds copper depth, a bevel and a contact shadow. The sign has no backing plaque. The building illustration is versioned in its image URL after removal of the former round-canopy trees.

## Navigation and enquiry usability

The homepage offers direct links to the service overview, property types, example report, process and FAQs. Property types appear before the report. Inner service, approach and enquiry pages share a three-link journey bar. Visible breadcrumbs and structured breadcrumb labels use the same short page names. Tablet/mobile navigation includes Home and closes on Escape, outside interaction, focus leaving the header or a desktop resize, with keyboard focus returned appropriately on Escape.

The enquiry progress controls allow returning to completed stages and editing any stage from the summary. Future stages remain disabled until preceding validation succeeds. Values stay in React memory during stage changes, with a compact property recap during the later stages; they are not persisted across a page reload. Heading focus moves after the next stage has rendered and stays below the sticky header. Custom validation errors are focused and associated with the form. There is no change to validation rules, lead delivery, storage or advertising.

On the enquiry page, floating contacts hide while the form intersects the viewport so they cannot cover fields, consent or actions. They return outside that area. Direct phone and WhatsApp links remain in the enquiry introduction, and the footer contacts are unchanged.

## Publication

The approved production hostname is `fm.tawodco.com`, attached only to the independent `tawod-properties` project. Production uses `SITE_URL=https://fm.tawodco.com` and `SITE_INDEXABLE=true`; other environments remain non-indexable by default. Vercel hostnames also receive an `X-Robots-Tag: noindex, nofollow` header to keep the temporary URL out of search. Run the build and tests with the same `SITE_INDEXABLE` value. Public availability on the custom hostname depends on its external DNS record. Advertising is a separate launch step.

