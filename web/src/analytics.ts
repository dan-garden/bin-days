/**
 * Tells Google Tag Manager (loaded by index.html) that something worth counting happened, as a
 * data layer event its GA4 tag passes on. Never anything that identifies a home: no address.
 * Events pushed before Tag Manager loads wait in the data layer, and are sent when it does.
 */
declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

type Params = Record<string, string | number | boolean>;

export function track(event: string, params: Params = {}) {
  window.dataLayer ??= [];
  window.dataLayer.push({ event, ...params });
}
