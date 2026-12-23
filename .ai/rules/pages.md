---
paths:
  - 'resources/js/pages/**'
---

# Pages

## Every page body uses Page, PageHeader, PageFilters and PageBody
Regardless of the top bar or sidebar, each page body is built from `@/components/page` in this order: `PageHeader` (page title on the left, action buttons on the right), then `PageFilters` (listing pages only; the filter row wraps), then `PageBody`. Filters sit between the header and the body, never inside the body. Wrap the three in `Page`. Do not hand-roll header or toolbar divs in pages.
