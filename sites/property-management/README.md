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

The three-step enquiry prepares a property-specific WhatsApp message for 0533152133. The visitor reviews the message and sends it in WhatsApp. It does not claim a server-side lead was saved or delivered. No third-party analytics or advertising tags are active.

The namespaced `tawod-property-action` browser event is an integration point for a later independent measurement setup. It reports contact clicks and a prepared summary, not a qualified lead or signed contract. No personal form details are included in those events.

## Content

The property scene and report are labelled illustrative. No client contracts, case-study outcomes, star ratings, operating hours, licences or response-time guarantees are invented. Operating scope, specialist work, coverage, materials and parts are agreed for each property.

The established Tawod contact number and brand assets were used; re-confirm any dedicated sales routing before the campaign launches. There is no rental collection or leasing promise in the scope.

## Publication

The initial delivery is a review deployment. Connecting the custom hostname, enabling indexing and launching advertising are separate publication steps after the site is reviewed.

