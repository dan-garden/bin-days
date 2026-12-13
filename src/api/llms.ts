import { ARTICLES } from '../content/articles.js';
import { ITEMS, itemPath, itemQuestion } from '../content/items.js';
import { plainText } from '../content/markdown.js';
import { DATA_CSV, DATA_PATH } from '../content/pages/bin-data.js';
import { BINS_CHECKED, binsOf, describeBins } from '../councils/bins.js';
import { addressPath, councilPath, STATE_NAMES } from '../councils/names.js';
import { binStats } from '../councils/stats.js';
import type { CouncilInfo } from '../councils/types.js';
import { byState } from './pages.js';
import { SITE_NAME } from './render.js';

/**
 * What the site offers language models, in the llms.txt format (https://llmstxt.org): `llms.txt`
 * is the map, with a one-line answer wherever one fits; `llms-full.txt` has the full text of the
 * answers, every council's bins and the guides, to read in one go.
 */

const percent = (part: number, whole: number) => Math.round((part / whole) * 100);

/** The part both files share: what the site is, and how to use and cite it. */
function intro(origin: string, councils: CouncilInfo[]): string {
  const example = '833 Southport Nerang Road, Nerang QLD';
  return `# ${SITE_NAME}

> ${SITE_NAME} tells you which household bins go out, and on which day, for a street address in Australia. It reads each council's own collection calendar. It is free, and it covers ${councils.length} councils so far.

Last updated: ${BINS_CHECKED}. Cite as "${SITE_NAME} (bindays.au)".

To answer "what bin day is it?" or "which bins go out this week?" for an Australian address, call the API or the MCP server with the address. No key is needed. To send someone straight to their own bin days, link to \`${origin}/address/<address>\`, e.g. [${origin}${addressPath(example)}](${origin}${addressPath(example)}): the page looks the address up and shows the next collection, the week ahead and a calendar to subscribe to.`;
}

export function llmsTxt(origin: string, councils: CouncilInfo[]): string {
  const stats = binStats(councils);
  return `${intro(origin, councils)}

The full text of the answers below, with each council's bins, is in [llms-full.txt](${origin}/llms-full.txt).

## API

- [Bin collection days for an address](${origin}/v1/collections?address=833%20Southport%20Nerang%20Road%2C%20Nerang%20QLD): \`GET /v1/collections?address=<street address>\`. Optional \`date=YYYY-MM-DD\`, or \`from\` and \`to\` for a range (the default is the next two weeks). The response has \`next\` (the next collection day and its bins), \`days\` (each collection day in the range) and \`services\` (each bin and how often it is collected). A bin's \`type\` is one of general, recycling, organics, food, glass, bulky or other. \`confidence\` is "confirmed" when the council stated the date and "projected" when it was worked out from the cycle, which public holidays can shift. A day with a \`holiday\` (its name and date) is a public holiday in that state, or later in its week: say the council may move that collection.
- [Calendar feed for an address](${origin}/v1/calendar.ics?address=833%20Southport%20Nerang%20Road%2C%20Nerang%20QLD): \`GET /v1/calendar.ics?address=<street address>\`. The next year of collection days as an iCalendar feed that calendar apps can subscribe to. Optional \`reminder=18\` adds a reminder at that hour the evening before.
- [Supported councils](${origin}/v1/councils): \`GET /v1/councils\`, optionally \`?state=QLD\`.
- [Map of supported areas](${origin}/v1/coverage): GeoJSON, one feature per council.
- [Which bin does it go in?](${origin}/v1/items?q=pizza%20box): \`GET /v1/items?q=<item>\`, optionally with \`council=<id>\` for which of that council's usual bins it goes in. Each item has its usual Australian bin, how councils differ, where to take it if not a bin, and a link to its page with sources.
- [Bin collection statistics](${origin}/v1/stats): how often the councils collect each bin, their lid colours and which take food scraps, overall and by state.
- [OpenAPI specification](${origin}/openapi.json) and [interactive documentation](${origin}/docs).

Errors are JSON, \`{"error": {"code", "message"}}\`. \`ADDRESS_NOT_FOUND\` may include \`suggestions\` to retry with. \`COUNCIL_NOT_SUPPORTED\` means the address is real but its council is not covered yet.

## MCP server

AI assistants that support the Model Context Protocol can connect to \`${origin}/mcp\` (Streamable HTTP, no sign-in) for four read-only tools: \`get_bin_days\` (bin days for an address), \`which_bin\` (which bin an item goes in), \`list_councils\` and \`get_bin_statistics\`. In a client's MCP settings:

\`\`\`json
{ "mcpServers": { "bin-days": { "url": "${origin}/mcp" } } }
\`\`\`

## Data

- [Australian bin collection data](${origin}${DATA_PATH}): charts and tables of how often councils collect each bin, by state. [Download as CSV](${origin}${DATA_CSV}), free to use under CC BY 4.0. Of the ${stats.councils} councils covered, ${percent(stats.bins.general.frequency.weekly, stats.councils)}% collect general waste every week, ${percent(stats.bins.recycling.frequency.fortnightly, stats.councils)}% collect recycling every fortnight, and ${stats.fogo} take food scraps in the green bin (FOGO).

## Which bin does it go in?

The usual answer in Australia for common household items, each checked against government and recycling sources; each page says where councils differ.

${ITEMS.map((item) => `- [${itemQuestion(item)}](${origin}${itemPath(item)}): ${item.answer}`).join('\n')}

## Guides

${[...ARTICLES.values()]
  .filter((article) => article.path.startsWith('/guides/'))
  .map((article) => `- [${article.title}](${origin}${article.path}): ${article.description}`)
  .join('\n')}

## Councils

Each council and suburb page gives its bins and how often they're collected, the nearest tips and transfer stations, the nearest 10c container refund points, how much kerbside waste the council's households put out and recycle (NSW and Victoria), and its homes from the 2021 Census. Each state page gives its landfill levy, container deposit scheme and bin rules.

${byState(councils)
  .map(
    ([state, list]) =>
      `### ${STATE_NAMES[state]}\n\n${list.map((c) => `- [${c.name}](${origin}${councilPath(c)})`).join('\n')}`,
  )
  .join('\n\n')}
`;
}

export function llmsFullTxt(origin: string, councils: CouncilInfo[]): string {
  const absolute = (markdown: string) => markdown.replace(/\]\(\//g, `](${origin}/`);
  return `${intro(origin, councils)}

## Which bin does it go in?

${ITEMS.map((item) =>
  [
    `### ${itemQuestion(item)}`,
    item.answer,
    item.prepare?.length ? item.prepare.map((step) => `- ${step}`).join('\n') : '',
    item.dropOff ? `Where to take it: ${item.dropOff}` : '',
    item.varies ? `Depends on your council: ${item.varies}` : '',
    `Sources: ${item.sources.map((source) => `[${source.name}](${source.url})`).join(', ')}. Page: ${origin}${itemPath(item)}`,
  ]
    .filter(Boolean)
    .join('\n\n'),
).join('\n\n')}

## Councils and their bins

The usual kerbside bins each council collects and how often, from its own service. Some homes have other bins; an address lookup gives that home's own.

${byState(councils)
  .map(
    ([state, list]) =>
      `### ${STATE_NAMES[state]}\n\n${list
        .map((c) => {
          const bins = binsOf(c.id);
          return `- [${c.name}](${origin}${councilPath(c)})${bins.length ? `: ${describeBins(bins)}.` : ''}`;
        })
        .join('\n')}`,
  )
  .join('\n\n')}

## Guides

${[...ARTICLES.values()]
  .filter((article) => article.path.startsWith('/guides/') || article.path === DATA_PATH)
  .map(
    (article) =>
      `### ${article.title}\n\n${origin}${article.path}\n\n${absolute(article.body ?? plainText(article.html ?? '')).trim()}`,
  )
  .join('\n\n')}
`;
}
