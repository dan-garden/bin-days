// Types only: this module is also bundled into the UI, so it must not pull in the generated data.

import type { StateStats } from '../councils/stats.js';
import type { Homes } from './census.js';
import type { Facility, FacilityKind } from './facilities.js';
import type { RefundPoint, RefundPointKind } from './refund-points.js';
import type { WasteStats } from './waste-stats.js';

/**
 * The sentences a place's facts are told in, shared by the server's page and the UI, so both say
 * exactly the same thing.
 */

/** The Census the homes figures come from (src/places/census.ts). */
export const CENSUS_YEAR = 2021;

/** What each kind is, as a label. */
export const FACILITY_KINDS: Record<FacilityKind, string> = {
  tip: 'Tip or transfer station',
  reuse: 'Reuse shop',
  ewaste: 'E-waste drop-off',
  sorting: 'Recycling sorting centre',
};

/** What each kind of refund point is, as a label. */
export const REFUND_POINT_KINDS: Record<RefundPointKind, string> = {
  depot: 'Refund depot',
  machine: 'Reverse vending machine',
  counter: 'Over the counter',
  'drop-off': 'Bag drop',
  donation: 'Donation point',
};

const kg = (n: number) => `${n.toLocaleString('en-AU')} kg`;

/** "In 2024–25, Gold Coast's households put out 356 kg of kerbside waste per person (NSW: 356 kg)…" */
export const wasteText = (waste: WasteStats, council: string, state: string) =>
  `In ${waste.year}, ${council} households put out ${kg(waste.perPerson)} of kerbside waste per person, ${
    waste.perPerson > waste.state.perPerson
      ? 'more than'
      : waste.perPerson < waste.state.perPerson
        ? 'less than'
        : 'the same as'
  } the ${state} average of ${kg(waste.state.perPerson)}. ${waste.recycled}% of it was recycled or composted (${state}: ${waste.state.recycled}%), and ${kg(waste.rubbish)} per person went in the red bin to landfill.`;

/** "Of the 17 Queensland councils Bin Days covers, 88% collect general waste every week…" */
export const stateBinsText = (bins: StateStats) => {
  const share = (n: number) => `${Math.round((n / bins.councils) * 100)}%`;
  return `Of the ${bins.councils} ${bins.name} councils Bin Days covers, ${share(bins.weeklyGeneral)} collect general waste every week, ${share(bins.organics)} have a green organics bin, ${share(bins.fogo)} take food scraps in it (FOGO) and ${share(bins.glass)} have a separate glass bin.`;
};

export const stateWasteText = (
  waste: { year: string; perPerson: number; recycled: number },
  state: string,
) =>
  `In ${waste.year}, ${state} households put out an average of ${kg(waste.perPerson)} of kerbside waste per person, and ${waste.recycled}% of it was recycled or composted.`;

export const chargeText = (waste: WasteStats, council: string) =>
  waste.charge
    ? `${council}'s standard yearly waste charge for a house is $${waste.charge.toLocaleString('en-AU')}.`
    : '';

/** "Southport has 12,345 homes: 40% houses, 10% townhouses and 50% apartments." */
export const homesText = (homes: Homes, where: string) =>
  `At the ${CENSUS_YEAR} Census, ${where} had ${homes.population.toLocaleString('en-AU')} people in ${homes.homes.toLocaleString('en-AU')} homes: ${homes.houses}% houses, ${homes.townhouses}% townhouses and ${homes.apartments}% apartments.`;

/** Apartments usually share bins; worth saying where there are many. */
export const apartmentsText = (homes: Homes) =>
  homes.apartments >= 25
    ? 'Apartment blocks often share bins, and some have their own collection day, so check with your building manager or strata as well.'
    : '';

/** A map of a place, to find the way there. */
export const mapLink = (place: { latitude: number; longitude: number }) =>
  `https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}`;

export const distanceText = (km: number) =>
  km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;

export const facilityText = (facility: Facility & { km?: number }) =>
  [
    FACILITY_KINDS[facility.kind],
    facility.address,
    facility.km === undefined ? '' : `${distanceText(facility.km)} away`,
  ]
    .filter(Boolean)
    .join(' · ');

export const refundPointText = (point: RefundPoint & { km?: number }) =>
  [
    REFUND_POINT_KINDS[point.kind],
    point.address,
    point.km === undefined ? '' : `${distanceText(point.km)} away`,
  ]
    .filter(Boolean)
    .join(' · ');
