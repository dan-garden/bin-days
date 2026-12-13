import type { Article } from '../content/articles.js';
import { ARTICLES, GUIDES, GUIDES_PATH } from '../content/articles.js';
import { coverPath } from '../content/covers.js';
import { type Faq, placeFaq } from '../content/faq.js';
import { KIDS_GUIDES } from '../content/guides/kids/index.js';
import { placeItems } from '../content/item-search.js';
import { markdownToHtml, plainText } from '../content/markdown.js';
import type { AustralianState } from '../core/types.js';
import { AUSTRALIAN_STATES } from '../core/types.js';
import { binsOf, type CouncilBin, describeBins, howOften, lidColour } from '../councils/bins.js';
import {
  addressPath,
  councilPath,
  councilWithShortName,
  STATE_NAMES,
  shortCouncilName,
  sourceDescription,
  statePath,
  suburbPath,
} from '../councils/names.js';
import { nearestSuburbs, type Suburb, suburbsOf } from '../councils/suburbs.js';
import type { CouncilInfo } from '../councils/types.js';
import { boundsOf, centreOf, distanceKm } from '../geo/bounds.js';
import { councilHomes } from '../places/census.js';
import { localFaq } from '../places/faq.js';
import { councilFacts, type LocalFacts, stateFacts, suburbFacts } from '../places/index.js';
import type { Coverage } from '../service.js';
import { localHtml } from './local.js';
import {
  councilLinks,
  escapeHtml,
  faqHtml,
  link,
  type Page,
  SITE_NAME,
  suburbLinks,
} from './render.js';

/**
 * Every kind of page on the website, each built from the council registry and
 * the site's written content: what it says in its head, the plain HTML for
 * readers without JavaScript, and the data the UI draws the page from.
 */

type CouncilLink = Pick<CouncilInfo, 'id' | 'name' | 'state'>;

/** What the UI needs to know about the page it was served on. */
export interface PageData {
  /** The breadcrumb after the home page; the last step is this page. */
  trail?: Array<{ name: string; path: string }>;
  /** The page's own heading and introduction, on pages that aren't about a place. */
  heading?: { title: string; lede: string };
  /** Set on a state's page. */
  state?: AustralianState;
  /** Set on a shared link to one address, which the UI looks up straight away. */
  address?: string;
  /** Set on a council's page. */
  council?: Pick<CouncilInfo, 'id' | 'name' | 'state' | 'website' | 'platform'>;
  /** The closest other councils, nearest first. */
  nearby?: CouncilLink[];
  /** Set on a suburb's page, along with its council. */
  suburb?: Suburb;
  /** Suburbs to link to: all of the council's on its own page, the nearest ones on a suburb's. */
  suburbs?: string[];
  /** The bins the council collects, on its pages and its suburbs'. */
  bins?: CouncilBin[];
  /** Common items and which of the council's bins each goes in, on its pages and its suburbs'. */
  whichBin?: ReturnType<typeof placeItems>;
  /** What's particular to the place about rubbish and recycling (src/places). */
  local?: LocalFacts;
  /** Common questions, with answers as HTML. */
  faq?: Faq[];
  /** A written page's text as HTML, and when it was last checked (`YYYY-MM-DD`). */
  article?: { html: string; updated: string };
  /** How the top of a written page looks (`Article['hero']`). */
  hero?: 'plain' | 'answer';
  /** Every supported council, on the pages that list them, so the UI needn't fetch them. */
  councils?: CouncilLink[];
  /** How many councils are supported. The UI asks for the coverage map by this number, so a
   * browser's saved copy is not reused once a council has been added. */
  councilCount?: number;
}

const HOME = { name: SITE_NAME, path: '/' };

/** The questions people most often search before finding Bin Days (from Search Console). */
const homeFaq: Faq[] = [
  {
    question: 'What bins go out this week?',
    answer:
      "It depends on your street: most councils collect general waste every week, and recycling and the green bin on alternate weeks. Type your address above to see this week's bins and the weeks after. [Why the bins change each week](/guides/what-bins-go-out-this-week).",
  },
  {
    question: 'When is bin day in my area?',
    answer:
      'Bin day is set street by street, so two houses in the same suburb can have different days. Type your address above and Bin Days asks your council for your exact day. You can also [pick your council](#coverage).',
  },
  {
    question: 'Is it the yellow bin or the green bin this week?',
    answer:
      'Your address shows which bins go out, with their lid colours, for this week and the weeks after. In most areas the yellow recycling bin and the green bin take turns each fortnight. [What each lid colour means](/guides/bin-lid-colours).',
  },
  {
    question: 'What bins go out tonight?',
    answer:
      "Bins go out the night before collection. Look up your address to see tomorrow's bins: if your bin day is tomorrow, Bin Days says to put them out tonight.",
  },
  {
    question: 'How do I find my bin day?',
    answer:
      "Type your street address into the box at the top of this page. Bin Days finds your council and reads your day from the council's own system, for free, with no app or account.",
  },
  {
    question: 'Can I get a reminder before bin night?',
    answer:
      'Yes. After looking up your address, choose **Add to your calendar**: your calendar gets a year of bin days that updates itself, with a reminder the evening before. [How to set it up](/guides/bin-day-calendar).',
  },
];

/** A place's description, ending with what to do when there's room: search results show about 160 characters. */
const withAsk = (text: string) => {
  const ask = `${text} Type your address for your day and this week's bins.`;
  return ask.length <= 160 ? ask : text;
};
/** How many neighbouring councils a council's page links to. */
const NEARBY = 6;
/** How many nearby suburbs a suburb's page links to. */
const NEARBY_SUBURBS = 12;

const asLink = ({ id, name, state }: CouncilLink): CouncilLink => ({ id, name, state });

/** States that have at least one council, biggest first, each with its councils. */
export function byState(councils: CouncilInfo[]): Array<[AustralianState, CouncilInfo[]]> {
  return AUSTRALIAN_STATES.map((state): [AustralianState, CouncilInfo[]] => [
    state,
    councils.filter((c) => c.state === state),
  ])
    .filter(([, list]) => list.length > 0)
    .sort((a, b) => b[1].length - a[1].length);
}

export function homePage(councils: CouncilInfo[]): Page {
  const places = councils.map((c) => shortCouncilName(c.name));
  const sample = ['Brisbane', 'Adelaide', 'Canberra', 'Gold Coast', 'Hobart'].filter((p) =>
    places.includes(p),
  );
  const including = sample.length ? `, including ${sample.join(', ')}` : '';
  const lead = `Find your bin day: type your address to see which bins go out this week, and tonight. Free for ${councils.length} Australian councils`;
  // The sample councils only if they fit in what search results show (about 160 characters).
  const description = `${lead}${lead.length + including.length < 160 ? including : ''}.`;
  const faq = homeFaq.map(({ question, answer }) => ({ question, answer: markdownToHtml(answer) }));
  return {
    path: '/',
    title: `Find your bin day: which bins go out this week? | ${SITE_NAME}`,
    description,
    trail: [HOME],
    data: { councils: councils.map(asLink), faq },
    schema: () => [faqSchema(faq)],
    body: [
      `<p>${escapeHtml(description)}</p>`,
      '<h2>Common questions</h2>',
      faqHtml(faq),
      '<h2>Supported councils</h2>',
      ...byState(councils).flatMap(([state, list]) => [
        `<h3>${link(statePath(state), `${STATE_NAMES[state]} bin days`)}</h3>`,
        councilLinks(list),
      ]),
      '<p>Developers and AI assistants: see <a href="/llms.txt">llms.txt</a> and the <a href="/docs">API documentation</a>.</p>',
    ],
  };
}

/** A shared link to one address: the home page, opened on that address's bins. */
export function addressPage(address: string, councils: CouncilInfo[]): Page {
  const home = homePage(councils);
  return {
    ...home,
    path: addressPath(address),
    title: `Bin days for ${address}`,
    description: `Which bins go out, and when, at ${address}.`,
    data: { ...home.data, address },
    private: true,
  };
}

export function statePage(state: AustralianState, councils: CouncilInfo[]): Page {
  const name = STATE_NAMES[state];
  const inState = councils.filter((c) => c.state === state);
  // The councils most people in the state live in, named so a search for them finds this page.
  const biggest = [...inState]
    .sort((a, b) => (councilHomes(b.id)?.population ?? 0) - (councilHomes(a.id)?.population ?? 0))
    .slice(0, 3)
    .map((c) => shortCouncilName(c.name));
  const more = inState.length - biggest.length;
  const description = `Find your bin day in ${name}: ${biggest.join(', ')}${more ? ` and ${more} more council${more === 1 ? '' : 's'}` : ''}. Type your address to see which bins go out this week, free.`;
  return {
    path: statePath(state),
    title: `${state} bin days: which bins go out this week | ${name}`,
    description,
    trail: [HOME, { name, path: statePath(state) }],
    image: { path: coverPath({ path: statePath(state) }), alt: `${name} bin days` },
    data: { state, councils: councils.map(asLink), local: stateFacts(state) },
    body: [
      `<p>${escapeHtml(description)}</p>`,
      `<h2>Councils in ${escapeHtml(name)}</h2>`,
      councilLinks(inState),
      ...localHtml(stateFacts(state), name),
      `<p>${link('/', 'Bin days in other states')}</p>`,
    ],
    schema: (origin) => [
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: `Councils in ${name}`,
        numberOfItems: inState.length,
        itemListElement: inState.map((council, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: council.name,
          url: origin + councilPath(council),
        })),
      },
    ],
  };
}

/** A council's share image, which its suburbs' pages use too. */
const councilImage = (council: CouncilInfo) => ({
  path: coverPath({ path: councilPath(council) }),
  alt: `${shortCouncilName(council.name)} bin day`,
});

/** What a council's page and its suburbs' pages share: the council, its bins and the questions. */
function placeData(council: CouncilInfo, local: LocalFacts, suburb?: Suburb): PageData {
  const { id, name, website, platform } = council;
  const bins = binsOf(id);
  return {
    council: {
      id,
      name,
      state: council.state,
      ...(website ? { website } : {}),
      ...(platform ? { platform } : {}),
    },
    ...(suburb ? { suburb } : {}),
    ...(bins.length ? { bins, whichBin: placeItems(bins) } : {}),
    faq: [...placeFaq({ council, suburb }), ...localFaq(local, STATE_NAMES[council.state])].map(
      ({ question, answer }) => ({
        question,
        answer: markdownToHtml(answer),
      }),
    ),
  };
}

/** The bins and how often each goes, as a list. */
const binsHtml = (bins: CouncilBin[]) =>
  `<ul>${bins
    .map((bin) => {
      const lid = bin.colour ? ` (${lidColour(bin.colour)} lid)` : '';
      const often = howOften(bin.frequency);
      return `<li>${escapeHtml(`${bin.name}${lid}${often ? `: ${often}` : ''}`)}</li>`;
    })
    .join('')}</ul>`;

/** The council as a service search engines can describe, for the area a page is about. */
function serviceSchema(council: CouncilInfo, place: string, areaServed: object): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'GovernmentService',
    name: `${place} household bin collection`,
    serviceType: 'Household waste and recycling collection',
    provider: {
      '@type': 'GovernmentOrganization',
      name: council.name,
      ...(council.website ? { url: council.website } : {}),
    },
    areaServed,
  };
}

const faqSchema = (faq: Faq[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: plainText(answer) },
  })),
});

/** The parts of a council or suburb page's text that say what the bins are and answer questions. */
function placeBody(data: PageData, where: string): string[] {
  return [
    ...(data.bins?.length
      ? [`<h2>Bins collected in ${escapeHtml(where)}</h2>`, binsHtml(data.bins)]
      : []),
    ...(data.whichBin?.length
      ? [`<h2>Which bin? In ${escapeHtml(where)}</h2>`, whichBinHtml(data.whichBin)]
      : []),
    ...(data.faq?.length ? ['<h2>Common questions</h2>', faqHtml(data.faq)] : []),
  ];
}

/** Each item, the council's bin for it (or none) and why, linking to the item's page. */
const whichBinHtml = (items: NonNullable<PageData['whichBin']>) =>
  `<ul>${items
    .map(
      (item) =>
        `<li>${link(item.path, item.name)}: ${escapeHtml(item.bin ? item.bin.name : 'not in a kerbside bin')}${item.note ? ` (${escapeHtml(item.note)})` : ''}</li>`,
    )
    .join('')}</ul><p>${link('/which-bin', 'More items: which bin does it go in?')}</p>`;

export function councilPage(council: CouncilInfo, nearby: CouncilLink[]): Page {
  const place = shortCouncilName(council.name);
  const state = STATE_NAMES[council.state];
  const local = councilFacts(council);
  const data: PageData = {
    ...placeData(council, local),
    nearby,
    suburbs: suburbsOf(council.id).map((s) => s.name),
    local,
  };
  const collects = data.bins?.length
    ? ` ${councilWithShortName(council)} collects ${describeBins(data.bins)}.`
    : '';
  const description = withAsk(`When is bin day in ${place}?${collects}`);
  return {
    path: councilPath(council),
    title: `${place} bin days: which bins go out this week | ${council.state}`,
    description,
    trail: [
      HOME,
      { name: state, path: statePath(council.state) },
      { name: `${place} bin day`, path: councilPath(council) },
    ],
    image: councilImage(council),
    data,
    body: [
      `<p>${escapeHtml(description)}</p>`,
      '<h2>How it works</h2>',
      `<ol><li>Type your street address in ${escapeHtml(place)}.</li><li>We look your property up with ${escapeHtml(council.name)}.</li><li>You see your next collection day and which bins to put out, plus the weeks after.</li></ol>`,
      `<p>The dates come from ${escapeHtml(sourceDescription(council))}.${council.website ? ` ${link(council.website, `${council.name} website`)}` : ''}</p>`,
      ...placeBody(data, place),
      ...localHtml(local, state),
      ...(data.suburbs?.length
        ? [`<h2>Suburbs in ${escapeHtml(place)}</h2>`, suburbLinks(council, data.suburbs)]
        : []),
      ...(nearby.length
        ? [`<h2>Councils near ${escapeHtml(place)}</h2>`, councilLinks(nearby)]
        : []),
      `<p>${link(statePath(council.state), `All ${state} councils`)}</p>`,
    ],
    schema: () => [
      serviceSchema(council, place, {
        '@type': 'AdministrativeArea',
        name: `${place}, ${state}`,
      }),
      ...(data.faq?.length ? [faqSchema(data.faq)] : []),
    ],
  };
}

export function suburbPage(council: CouncilInfo, suburb: Suburb): Page {
  const place = shortCouncilName(council.name);
  const state = STATE_NAMES[council.state];
  const nearby = nearestSuburbs(council.id, suburb, NEARBY_SUBURBS).map((other) => other.name);
  const local = suburbFacts(council, suburb);
  const data: PageData = {
    ...placeData(council, local, suburb),
    suburbs: nearby,
    local,
  };
  const postcode = suburb.postcode ? ` (${suburb.postcode})` : '';
  const collects = data.bins?.length ? ` ${council.name} collects ${describeBins(data.bins)}.` : '';
  const description = withAsk(`When is bin day in ${suburb.name}${postcode}?${collects}`);
  const path = suburbPath(council, suburb.name);
  return {
    path,
    title: `${suburb.name} bin day & bin collection | ${place} ${council.state}${suburb.postcode ? ` ${suburb.postcode}` : ''}`,
    description,
    trail: [
      HOME,
      { name: state, path: statePath(council.state) },
      { name: `${place} bin day`, path: councilPath(council) },
      { name: suburb.name, path },
    ],
    image: councilImage(council),
    data,
    body: [
      `<p>${escapeHtml(description)}</p>`,
      `<p>${escapeHtml(suburb.name)} is in the ${escapeHtml(council.name)} area${suburb.postcode ? `, postcode ${suburb.postcode}` : ''}. The dates come from ${escapeHtml(sourceDescription(council))}. Collection days can differ from street to street, so the answer is for your own address.</p>`,
      ...placeBody(data, suburb.name),
      ...localHtml(local, state),
      ...(nearby.length
        ? [`<h2>Suburbs near ${escapeHtml(suburb.name)}</h2>`, suburbLinks(council, nearby)]
        : []),
      `<p>${link(councilPath(council), `All of ${place}`)}</p>`,
    ],
    schema: () => [
      serviceSchema(council, suburb.name, {
        '@type': 'Place',
        name: suburb.name,
        address: {
          '@type': 'PostalAddress',
          addressLocality: suburb.name,
          addressRegion: council.state,
          ...(suburb.postcode ? { postalCode: suburb.postcode } : {}),
          addressCountry: 'AU',
        },
        geo: { '@type': 'GeoCoordinates', latitude: suburb.latitude, longitude: suburb.longitude },
      }),
      ...(data.faq?.length ? [faqSchema(data.faq)] : []),
    ],
  };
}

/** A written page: a guide, the guides list, or one of the site's own pages. */
export function articlePage(article: Article): Page {
  const isGuide = article.path.startsWith(`${GUIDES_PATH}/`);
  const html = article.html ?? markdownToHtml(article.body ?? '');
  // A guide ends with the other guides in its series, so a reader (and a crawler) can carry on.
  const kids = KIDS_GUIDES.includes(article);
  const forKids = article.path.startsWith(`${GUIDES_PATH}/kids`);
  const series = kids ? KIDS_GUIDES : isGuide ? GUIDES : [];
  const others = series.filter((guide) => guide.path !== article.path);
  const related = (article.related ?? []).flatMap((path) => ARTICLES.get(path) ?? []);
  const more =
    (related.length
      ? `\n<h2>Related</h2>\n<ul>${related.map((page) => `<li>${link(page.path, page.title)}</li>`).join('')}</ul>`
      : '') +
    (others.length
      ? `\n<h2>${kids ? 'More for kids' : 'More guides'}</h2>\n<ul>${others.map((guide) => `<li>${link(guide.path, guide.title)}</li>`).join('')}</ul>`
      : '');
  return {
    path: article.path,
    title: article.seoTitle ?? `${article.title} | ${SITE_NAME}`,
    description: article.description,
    trail: [
      HOME,
      ...(isGuide ? [{ name: 'Guides', path: GUIDES_PATH }] : []),
      ...(article.parents ?? []),
      { name: article.title, path: article.path },
    ],
    data: {
      heading: { title: article.title, lede: article.hero === 'answer' ? '' : article.description },
      article: { html: html + more, updated: article.updated },
      ...(article.hero ? { hero: article.hero } : {}),
    },
    body: [html + more],
    image: { path: coverPath(article), alt: article.title },
    article: {
      modified: article.updated,
      section: forKids
        ? 'For kids'
        : (article.parents?.at(-1)?.name ?? (isGuide ? 'Guides' : SITE_NAME)),
    },
    schema: (origin) => [
      {
        '@context': 'https://schema.org',
        '@type': isGuide ? 'Article' : 'WebPage',
        headline: article.title,
        description: article.description,
        dateModified: article.updated,
        url: origin + article.path,
        mainEntityOfPage: origin + article.path,
        image: origin + coverPath(article),
        inLanguage: 'en-AU',
        isAccessibleForFree: true,
        ...(forKids
          ? {
              audience: {
                '@type': 'PeopleAudience',
                suggestedMinAge: 6,
                suggestedMaxAge: 12,
                audienceType: 'Children, parents and teachers',
              },
            }
          : {}),
        author: { '@id': `${origin}/#organization` },
        publisher: { '@id': `${origin}/#organization` },
        isPartOf: { '@id': `${origin}/#website` },
      },
      ...(article.schema?.(origin) ?? []),
    ],
  };
}

/** The closest other councils to one council, by the middle of each council's area. */
export function nearestCouncils(coverage: Coverage, council: CouncilInfo): CouncilLink[] {
  const centres = new Map<string, { link: CouncilLink; centre: [number, number] }>();
  for (const feature of coverage.features) {
    const { council: id, name, state } = feature.properties;
    const bounds = boundsOf(feature.geometry.coordinates);
    if (bounds) centres.set(id, { link: { id, name, state }, centre: centreOf(bounds) });
  }
  const here = centres.get(council.id)?.centre;
  if (!here) return [];
  return [...centres.values()]
    .filter((other) => other.link.id !== council.id)
    .sort((a, b) => distanceKm(here, a.centre) - distanceKm(here, b.centre))
    .slice(0, NEARBY)
    .map((other) => other.link);
}
