import type { Article } from '../articles.js';

export const privacy: Article = {
  path: '/privacy',
  title: 'Privacy',
  description:
    'Bin Days has no ads and no accounts. This page says exactly what happens to the address you type, and what Google Analytics sees.',
  updated: '2026-12-13',
  body: `
## The short version

Bin Days has no ads and no accounts, and it doesn't know who you are. It uses Google Analytics to count visits and see which pages are useful, but never sends it the addresses you look up. To find your bin day it has to use your address, and this page says where that goes.

## When you look up an address

1. As you type, what you've typed so far is sent to [Geoscape](https://geoscape.com.au)'s address service, which suggests real addresses to pick from. When you pick one, Geoscape is asked where it is.
2. If you didn't pick a suggestion, your address is sent to [OpenStreetMap's Nominatim service](https://nominatim.org) to place it on a map, and the location to the Australian Bureau of Statistics' boundary service to find your council.
3. Your address is sent to your council's own system (or the service the council uses) to get your bin days.
4. The answers are kept in our cache so the next lookup is quick and doesn't trouble the council again: the map location for 30 days, your property's bin days for up to 7 days, and the council area for 90 days. These are stored against the address, not against you.

Like most websites, our host keeps short-lived logs of the pages requested, which include the address in a lookup.

## Google Analytics

Bin Days uses Google Analytics, through Google Tag Manager, to count visits, see which pages people use and where they come from (for example, a search engine). Google sees the page you're on, your browser and device, roughly where you are, and your internet address, and it sets cookies to tell a returning visitor from a new one.

It never sees the street address you type: when you look one up, it's told only the suburb, postcode and council, so we can see which areas use Bin Days. When a search on the [Which bin?](/which-bin) pages finds nothing, it's told what was searched for (never anything with a number or an @ in it), so we know which items to add. Lookups themselves don't go through it, and it isn't loaded at all on shared address links, whose link holds an address. You can block it with [Google's opt-out add-on](https://tools.google.com/dlpage/gaoptout) or any tracker blocker, and Bin Days works just the same.

## In your browser

- Your browser remembers the last address you looked up, so it's there next time. It stays on your device, and pressing the clear button in the address box removes it.
- Your choice of light or dark theme is remembered the same way.
- The maps on council pages load from [OpenFreeMap](https://openfreemap.org), which sees your internet address as with any website.

## Calendar feeds and shared links

The calendar feed and the share link both contain the address in the link itself. If you add the feed to a calendar, your calendar app (for example Google Calendar) fetches it regularly. Anyone you give either link to can see that address.

## Questions

[Get in touch](/contact) if anything here is unclear.
`,
};
