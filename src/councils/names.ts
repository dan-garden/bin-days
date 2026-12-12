import type { AustralianState } from '../core/types.js';

/** Display names shared by the API's pages and the web UI. No dependencies, so the UI can bundle it. */

export const STATE_NAMES: Record<AustralianState, string> = {
  ACT: 'Australian Capital Territory',
  NSW: 'New South Wales',
  NT: 'Northern Territory',
  QLD: 'Queensland',
  SA: 'South Australia',
  TAS: 'Tasmania',
  VIC: 'Victoria',
  WA: 'Western Australia',
};

/**
 * The place a council is named after: "Brisbane City Council", "City of
 * Ballarat" and "Canberra (ACT Government)" become "Brisbane", "Ballarat" and
 * "Canberra".
 */
/**
 * The short names people search for some councils, e.g. "MRSC bin days" (from Search Console
 * queries). Named on the council's page so those searches find it.
 */
const SEARCHED_AS: Record<string, string[]> = {
  'qld/gold-coast': ['GCCC'],
  'qld/brisbane': ['BCC'],
  'qld/toowoomba': ['TRC'],
  'qld/moreton-bay': ['MBRC'],
  'sa/tea-tree-gully': ['TTG'],
  'vic/macedon-ranges': ['MRSC'],
  'vic/mildura': ['MRCC'],
  'vic/hume': ['HCC'],
  'vic/mornington-peninsula': ['MPSC'],
  'vic/greater-geelong': ['COGG'],
  'nsw/queanbeyan-palerang': ['QPRC'],
  'nsw/blue-mountains': ['BMCC'],
};

/** A council's full name with any short name people search it by: "City of Gold Coast (GCCC)". */
export const councilWithShortName = (council: { id: string; name: string }) => {
  const short = SEARCHED_AS[council.id];
  return short ? `${council.name} (${short.join(', ')})` : council.name;
};

export function shortCouncilName(name: string): string {
  return name
    .replace(/ \(.*\)$/, '')
    .replace(
      /^(The )?(Rural )?(City|Town|Shire|Municipality|District Council|Regional Council|Borough) of /,
      '',
    )
    .replace(/ ((Rural )?City|Regional|District|Shire|Municipal|Town|Borough)? ?Council$/, '');
}

/** Where a council's dates come from, to finish the sentence "The dates come from ...". */
export function sourceDescription(council: {
  name: string;
  platform?: string | undefined;
}): string {
  switch (council.platform) {
    case 'my-local-services':
      return `${council.name}'s collection zones in My Local Services, the South Australian Government's council services app`;
    case 'waste-info':
      return `${council.name}'s online collection calendar`;
    case 'opencities':
      return `${council.name}'s own website`;
    case 'council-api':
      return `${council.name}'s own bin day lookup`;
    case 'intramaps':
      return `${council.name}'s online property map`;
    case 'arcgis-zones':
    case 'zone-file':
    case 'pozi':
      return `the collection map ${council.name} publishes`;
    default:
      return `open data published for ${council.name}`;
  }
}

/** Where the state and council pages live. `/bin-days` itself leads to the home page's list. */
export const PAGES_PATH = '/bin-days';

/** A state's page on the website, e.g. `/bin-days/qld`. */
export const statePath = (state: string) => `${PAGES_PATH}/${state.toLowerCase()}`;

/** A council's landing page on the website, e.g. `/bin-days/qld/brisbane`. */
export const councilPath = (council: { id: string }) => `${PAGES_PATH}/${council.id}`;

/** A suburb's name as it appears in a page address: "Mount Kuring-Gai" becomes `mount-kuring-gai`. */
export const suburbSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** A suburb's page, under its council's, e.g. `/bin-days/qld/gold-coast/nerang`. */
export const suburbPath = (council: { id: string }, suburb: string) =>
  `${councilPath(council)}/${suburbSlug(suburb)}`;

const ADDRESS_PATH = '/address/';

/** A link that looks an address up when opened, e.g. `/address/1+Example+Street,+Nerang+QLD`. */
export const addressPath = (address: string) =>
  ADDRESS_PATH +
  encodeURIComponent(address.trim().replace(/\s+/g, ' '))
    .replace(/%20/g, '+')
    .replace(/%2C/g, ',')
    .replace(/%2F/g, '/');

/** The calendar feed of an address's bin days, with a reminder at that hour the evening before. */
export const calendarPath = (address: string, reminderHour?: number) =>
  `/v1/calendar.ics?${new URLSearchParams({
    address: address.trim().replace(/\s+/g, ' '),
    ...(reminderHour != null ? { reminder: String(reminderHour) } : {}),
  })}`;

/** The address an `addressPath` link carries, or nothing if the path isn't one. */
export function addressFromPath(path: string): string | undefined {
  if (!path.startsWith(ADDRESS_PATH)) return undefined;
  try {
    return (
      decodeURIComponent(path.slice(ADDRESS_PATH.length).replace(/\+/g, ' ')).trim() || undefined
    );
  } catch {
    return undefined; // a mangled link
  }
}

/** The heading and one-line introduction of each kind of page, shared by the server and the UI so they match exactly. */
export function pageHeading(page: {
  heading?: { title: string; lede: string } | undefined;
  council?: { name: string } | undefined;
  suburb?: { name: string } | undefined;
  state?: AustralianState | undefined;
  address?: string | undefined;
}): { title: string; lede: string } {
  if (page.heading) return page.heading;
  if (page.address) {
    return {
      title: 'Which bins go out?',
      lede: `Bin days for ${page.address}, from the council's collection calendar.`,
    };
  }
  if (page.council && page.suburb) {
    return {
      title: `${page.suburb.name} bin day`,
      lede: `${page.council.name} collects the bins in ${page.suburb.name}. Type your address to see your day, and which bins go out.`,
    };
  }
  if (page.council) {
    return {
      title: `${shortCouncilName(page.council.name)} bin day`,
      lede: `Type your address to see when ${page.council.name} collects, and which bins go out.`,
    };
  }
  if (page.state) {
    return {
      title: `${STATE_NAMES[page.state]} bin days`,
      lede: 'Type your address, or pick your council below, to see which bins go out.',
    };
  }
  return {
    title: 'Which bins go out?',
    lede: "Type your address and we'll check your council's collection calendar.",
  };
}
