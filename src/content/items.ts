import type { Article } from './articles.js';
import { binSvg, type Lid } from './illustrations.js';
import { ITEM_DATA } from './items.data.js';
import { escapeHtml, markdownToHtml } from './markdown.js';
import { ITEM_SEARCH_SLOT } from './slots.js';

/**
 * "Which bin does it go in?" pages, one per household item, each with its sources. The answers are
 * the usual Australian ones; where councils differ, the page says so and points to your own
 * council's bins. Each is a written page (`Article`), so it gets its route, sitemap entry and
 * breadcrumb like any guide.
 */

export const ITEMS_PATH = '/which-bin';
/** When the answers were last checked against their sources. */
const CHECKED = '2026-11-26';

export type ItemBin = 'recycling' | 'general' | 'organics' | 'glass' | 'none';

export interface Item {
  slug: string;
  name: string;
  bin: ItemBin;
  /** What else people call it, or type looking for it: "styrofoam", "tin foil". Shown on its page. */
  aliases?: readonly string[];
  /** Food or garden organics: where it goes depends on whether the council's green bin takes food. */
  organics?: 'food' | 'garden';
  /** Goes in a glass-only bin where the council has one. */
  glass?: boolean;
  answer: string;
  prepare?: readonly string[];
  varies?: string;
  dropOff?: string;
  sources: ReadonlyArray<{ name: string; url: string }>;
}

export const ITEMS: readonly Item[] = ITEM_DATA;

/** Each bin as the answer card shows it, in the lid colour councils usually paint it. */
const BINS: Record<ItemBin, { name: string; lid: string; colour: string }> = {
  recycling: { name: 'Recycling bin', lid: 'yellow lid', colour: '#fcc419' },
  general: { name: 'General waste bin', lid: 'red lid', colour: '#e03131' },
  organics: { name: 'Organics bin', lid: 'lime green lid', colour: '#82c91e' },
  glass: { name: 'Glass bin', lid: 'purple lid, where your council has one', colour: '#9c36b5' },
  none: { name: 'Not in any bin', lid: 'take it to a drop-off point', colour: '#868e96' },
};

export const itemPath = (item: Pick<Item, 'slug'>) => `${ITEMS_PATH}/${item.slug}`;

/** "Which bin do pizza boxes go in?" */
export function itemQuestion(item: Item, short = false) {
  // "Soft plastics (plastic bags and wrappers)" is plural by its first words.
  const bare = item.name.replace(/\s*\(.*\)$/, '');
  const plural = /s$/.test(bare) && !/ss$/.test(bare);
  // Only the first letter drops to lower case, so "TVs" stays as it is.
  const named = short ? bare : item.name;
  const name = named.charAt(0).toLowerCase() + named.slice(1);
  return `Which bin ${plural ? 'do' : 'does'} ${name} go in?`;
}

/** "Are pizza boxes recyclable?": how many people search for it, rather than "which bin". */
export function recyclableQuestion(item: Item) {
  const bare = item.name.replace(/\s*\(.*\)$/, '');
  const plural = /s$/.test(bare) && !/ss$/.test(bare);
  return `${plural ? 'Are' : 'Is'} ${bare.charAt(0).toLowerCase() + bare.slice(1)} recyclable?`;
}

const recyclableAnswer = (item: Item) =>
  item.bin === 'recycling' || item.bin === 'glass'
    ? `Yes: ${item.answer}`
    : item.bin === 'organics'
      ? `Not in the yellow recycling bin, but it can be composted: ${item.answer}`
      : item.bin === 'none'
        ? `Not in any household bin: ${item.answer}`
        : `Not in the yellow recycling bin: ${item.answer}`;

/** The bin drawn for each answer: its usual lid, or a crossed-out bin for "not in any bin". */
const ICON_LID: Record<ItemBin, Lid> = {
  recycling: 'yellow',
  general: 'red',
  organics: 'lime',
  glass: 'purple',
  none: 'black',
};

const binIcon = (bin: ItemBin) =>
  `<svg class="bin-answer-icon" viewBox="0 0 64 72" width="64" height="72" aria-hidden="true">${binSvg(ICON_LID[bin])}${
    bin === 'none'
      ? '<path d="M8 66L56 10" stroke="#e03131" stroke-width="6" stroke-linecap="round"/>'
      : ''
  }</svg>`;

/** The answer, first thing on the page: the bin itself (or bins), its name and lid, and why. */
const card = (item: Item) => {
  const bin = BINS[item.bin];
  const glass = item.glass && item.bin !== 'glass';
  return `<div class="bin-answer" style="--lid:${bin.colour}"><div class="bin-answer-icons">${binIcon(item.bin)}${glass ? binIcon('glass') : ''}</div><div class="bin-answer-body"><p class="bin-answer-bin"><strong>${escapeHtml(bin.name)}</strong> <span>${escapeHtml(glass ? `${bin.lid}, or the purple-lid glass bin if your council has one` : bin.lid)}</span></p><p class="bin-answer-text">${escapeHtml(item.answer)}</p></div></div>`;
};

/** Other words people search for it by: "Also searched for: styrofoam or foam boxes." */
const alsoCalled = (item: Item) =>
  item.aliases?.length
    ? `<p class="also-called">Also searched for: ${escapeHtml(
        item.aliases.length > 1
          ? `${item.aliases.slice(0, -1).join(', ')} or ${item.aliases.at(-1)}`
          : item.aliases[0]!,
      )}.</p>`
    : '';

/** Other items for the same bin, to carry on reading. */
const related = (item: Item) =>
  ITEMS.filter((other) => other.bin === item.bin && other.slug !== item.slug).slice(0, 6);

export function itemArticle(item: Item): Article {
  const others = related(item);
  // What to do comes first; the search for the next item; then the reference material.
  const todo = [
    item.prepare?.length
      ? `## Before it goes in\n\n${item.prepare.map((step) => `- ${step}`).join('\n')}`
      : '',
    item.dropOff ? `## Where to take it\n\n${item.dropOff}` : '',
    item.varies ? `## Does it depend on my council?\n\n${item.varies}` : '',
    `## Check your own bins\n\nCouncils don't all collect the same bins, and some take more than others. [Look up your address](/) to see your bins and your bin day, or read [what each lid colour means](/guides/bin-lid-colours).`,
  ];
  const reference = [
    `## ${recyclableQuestion(item)}\n\n${recyclableAnswer(item)}`,
    others.length
      ? `## More for the ${BINS[item.bin].name.toLowerCase()}\n\n${others.map((other) => `- [${other.name}](${itemPath(other)})`).join('\n')}`
      : '',
    `## Sources\n\n${item.sources.map((source) => `- [${source.name}](${source.url})`).join('\n')}`,
  ];
  const html = (parts: string[]) => markdownToHtml(parts.filter(Boolean).join('\n\n'));
  return {
    path: itemPath(item),
    title: itemQuestion(item),
    seoTitle: `${itemQuestion(item, true)} | Bin Days`,
    // Search results show about 160 characters, so a long answer gives its first sentence.
    description:
      item.answer.length > 160
        ? (item.answer.match(/^.+?\.(?=\s|$)/)?.[0] ?? item.answer)
        : item.answer,
    updated: CHECKED,
    parents: [
      { name: 'Guides', path: '/guides' },
      { name: 'Which bin?', path: ITEMS_PATH },
    ],
    related: [
      '/guides/kids/which-bin',
      '/guides/bin-lid-colours',
      ...(item.bin === 'organics' || item.bin === 'glass' ? ['/guides/fogo-and-glass-bins'] : []),
    ],
    // The answer card carries the answer, so the heading needs no line under it.
    hero: 'answer',
    html: card(item) + html(todo) + ITEM_SEARCH_SLOT + html(reference) + alsoCalled(item),
    schema: () => [
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: itemQuestion(item),
            acceptedAnswer: {
              '@type': 'Answer',
              text: [item.answer, item.varies].filter(Boolean).join(' '),
            },
          },
          {
            '@type': 'Question',
            name: recyclableQuestion(item),
            acceptedAnswer: { '@type': 'Answer', text: recyclableAnswer(item) },
          },
        ],
      },
    ],
  };
}

const ORDER: ItemBin[] = ['recycling', 'organics', 'general', 'glass', 'none'];

export const itemsIndex: Article = {
  path: ITEMS_PATH,
  title: 'Which bin does it go in?',
  seoTitle: 'Which bin does it go in? Household items A to Z | Bin Days',
  description:
    'Pizza boxes, batteries, soft plastics, coffee cups and more: which household bin each one goes in in Australia, or where to take it instead.',
  updated: CHECKED,
  parents: [{ name: 'Guides', path: '/guides' }],
  hero: 'plain',
  schema: (origin) => [
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Which bin does it go in?',
      numberOfItems: ITEMS.length,
      itemListElement: ITEMS.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: itemQuestion(item),
        url: origin + itemPath(item),
      })),
    },
  ],
  related: [
    '/guides/kids/which-bin',
    '/guides/bin-lid-colours',
    '/guides/fogo-and-glass-bins',
    '/data/bin-collections',
  ],
  html: [
    ITEM_SEARCH_SLOT,
    markdownToHtml(
      'These are the usual answers across Australia, each checked against government and recycling sources. Councils differ, so where an answer depends on yours, the page says so. [Look up your address](/) to see the bins you have, or, with the kids, try [Which bin? A guide for kids](/guides/kids/which-bin).',
    ),
    ...ORDER.filter((bin) => ITEMS.some((item) => item.bin === bin)).map(
      (bin) =>
        `<h2 class="bin-heading">${binIcon(bin)}${escapeHtml(BINS[bin].name)}</h2>${markdownToHtml(
          ITEMS.filter((item) => item.bin === bin)
            .map((item) => `- [${item.name}](${itemPath(item)})`)
            .join('\n'),
        )}`,
    ),
  ].join('\n'),
};

export const ITEM_ARTICLES = ITEMS.map(itemArticle);
