# Design language for this academic site

Use a warm, paper-like canvas and dark ink. Use system serif for names, headings and reading prose, and system sans for navigation, metadata, labels and controls. Use the same near-black ink as the body text for filled action pills, including Compare and Done. Use warm paper for their labels and reverse the contrast in dark mode. Reserve navy for text links and focus cues.

## Profile and reading

- Give the full name and university a line each. Widen the profile column on desktop. When space is tight, move the portrait above the identity before shrinking text. Preserve the full institution name.
- Justify reading paragraphs with automatic hyphenation where supported. Keep the last line naturally aligned and the reading width comfortable. Left-align titles and metadata.
- Center the portrait horizontally above the left-aligned profile text when stacked. Keep the existing portrait, academic content and navigation. Avoid brand logos, proprietary fonts, marketing heroes and decorative gradients.

## Research hierarchy

- Go directly from the Research title to search and filters. Give the research search field a 40 px radius at every width. Indicate focus with a single slate border and a subtle paper tint. Avoid a second dark outline.

- Set category headings noticeably larger than paper titles. On desktop, aim for 30 px and 20 px respectively. Use slate blue for Publications, terracotta for Working Papers and sage for Work in Progress. Keep paper titles in dark ink in light mode.
- Use fully rounded, opaque, borderless pills for research topics and publication actions. Pair terracotta with population aging, sage with banking and slate blue with macro-finance. Use contrasting text directly on the fill.
- Keep PDF, DOI and related actions compact with the same ink fill. Omit underlines on these actions and View All. Retain the arrow on View All, visible keyboard focus and clear hover feedback.
- Use a 2 px rule matching each category heading and quiet 1 px neutral rules between papers. Keep a flat bibliography, authors, venue and date or status. Preserve grouping, filters, abstracts, citation copying, links and relevant paper previews.

## Research graphics

Give the interactive population aging chart a prominent place in the main column before publications. On single-column screens, show it immediately after the profile. Draw directly on the page with fine gridlines, distinct line styles, readable units and a linked source. Support touch, pointer and keyboard input. Preserve locale, theme and reduced-motion behavior.

The chart compares the share of each population aged 65 and over. Show China, the world and OECD members by default. Match each legend sample to the line color and dash pattern.

When the chart returns to view, draw all series together from the earliest year to the latest over 1.35 seconds. Keep axes and gridlines still, then reveal the year marker. Keep filtering and data inspection immediate. Respect reduced motion by showing the complete chart immediately.

Use a single pill with an inset chevron to open a paper-colored filter panel. Keep the year range, searchable country and region multi-select, selected states and reset action together. Update the chart as selections change.

The [World Bank series](https://data.worldbank.org/indicator/SP.POP.65UP.TO.ZS) comes from UN World Population Prospects under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The local snapshot in `src/components/home/aging.json` contains annual percentages from 1960 through 2025, rounded to three decimals. It includes economies and regional or income aggregates with complete data.

Visual references: [Anthropic](https://getdesign.md/anthropic/design-md), [Svelte](https://getdesign.md/svelte/design-md), and [OpenAI](https://getdesign.md/openai/design-md), independent analyses by getdesign.md. Source documents are stored locally under `docs/design-references/` and are not redistributed.
