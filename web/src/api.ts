import type { PageData } from '../../src/api/site.js';
import type { CouncilInfo } from '../../src/councils/types.js';
import type { BinDaysResult, CollectionDay, Coverage, ServiceSummary } from '../../src/service.js';

/** The API's own types, so the UI can't drift from the response contract. */
export type { BinDaysResult, CollectionDay, CouncilInfo, Coverage, ServiceSummary };
export type Bin = CollectionDay['bins'][number];
/** What a link to a council needs. */
export type CouncilLink = Pick<CouncilInfo, 'id' | 'name' | 'state'>;

export class ApiError extends Error {
  constructor(
    message: string,
    /** The API's error code, e.g. `ADDRESS_NOT_FOUND`. */
    readonly code: string,
    /** Near-miss addresses the council does know. */
    readonly suggestions: string[] = [],
  ) {
    super(message);
  }
}

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, signal ? { signal } : {});
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(
      "Couldn't reach the server. Check your connection and try again.",
      'OFFLINE',
    );
  }
  const body = await response.json().catch(() => undefined);
  if (!response.ok) {
    const { message = 'Something went wrong', code = 'INTERNAL', suggestions } = body?.error ?? {};
    throw new ApiError(message, code, Array.isArray(suggestions) ? suggestions : []);
  }
  return body as T;
}

/** A lookup; `addressId` is a picked suggestion's, which places the address exactly. */
export const getCollections = (address: string, signal?: AbortSignal, addressId?: string) =>
  get<BinDaysResult>(
    `/v1/collections?${new URLSearchParams({ address, ...(addressId ? { addressId } : {}) })}`,
    signal,
  );

export interface AddressSuggestion {
  id: string;
  label: string;
}

/** Real addresses that start like what's been typed; none if suggestions are unavailable. */
export const getAddressSuggestions = (q: string, signal?: AbortSignal) =>
  get<{ suggestions: AddressSuggestion[] }>(
    `/v1/addresses?q=${encodeURIComponent(q)}`,
    signal,
  ).then((body) => body.suggestions);

export const getCouncils = () =>
  get<{ councils: CouncilInfo[] }>('/v1/councils').then((body) => body.councils);

/** The coverage map. `councilCount` only makes the address change when a council is added. */
export const getCoverage = (councilCount = 0) =>
  get<Coverage>(`/v1/coverage?councils=${councilCount}`);

/** What the server said about the page it served, e.g. which council's landing page this is. */
export function pageData(): PageData {
  try {
    return JSON.parse(document.getElementById('page-data')?.textContent ?? '{}');
  } catch {
    return {};
  }
}

/** A household item and the bin it goes in, as `/v1/items` gives it. */
export interface ItemMatch {
  slug: string;
  name: string;
  bin: 'recycling' | 'general' | 'organics' | 'glass' | 'none';
  answer: string;
  url: string;
}

/** Household items matching what's been typed, best first. */
export const searchItems = (q: string, signal?: AbortSignal) =>
  get<{ items: ItemMatch[] }>(`/v1/items?${new URLSearchParams({ q, limit: '8' })}`, signal).then(
    (body) => body.items,
  );
