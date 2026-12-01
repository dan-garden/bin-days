import type { AustralianState } from '../core/types.js';

/**
 * Facts about rubbish and recycling in each state and territory, kept by hand from official
 * sources, each linked. Levies change every 1 July: update `levy` then, and `CHECKED`.
 */

export const STATE_FACTS_CHECKED = '2026-12-01';

export interface StateFacts {
  /** The 10 cent container deposit scheme. */
  scheme: { name: string; started: string; finder: string };
  /** The levy on general waste sent to landfill, per tonne, where it's confirmed from the source. */
  levy?: { year: string; rates: string; source: string };
  /** Where the levy (or its absence) is explained, when we don't give a figure. */
  levyInfo?: string;
  /** Rules and rollouts for household bins, each with its source. */
  bins: Array<{ text: string; source: string }>;
  /** School and family programs about waste. */
  programs: Array<{ name: string; link: string }>;
}

export const STATE_FACTS: Record<AustralianState, StateFacts> = {
  NSW: {
    scheme: {
      name: 'Return and Earn',
      started: 'December 2017',
      finder: 'https://returnandearn.org.au/map',
    },
    levy: {
      year: '2026–27',
      rates:
        '$180.20 a tonne in the Sydney area and $103.80 in the regional levy area; the rest of NSW has none',
      source:
        'https://www.epa.nsw.gov.au/Your-environment/Waste/waste-levy/levy-regulated-area-and-levy-rates',
    },
    bins: [
      {
        text: 'By law, every household with a council general waste service must get a FOGO (food and garden) service by 1 July 2030.',
        source:
          'https://www.epa.nsw.gov.au/Your-environment/Recycling-and-reuse/business-government-recycling/Food-organics-and-garden-organics/fogo-mandates-and-rollout',
      },
    ],
    programs: [
      { name: 'Sustainable Schools NSW', link: 'https://aaeensw.org.au/sustainable-schools/' },
      {
        name: 'Return and Earn for schools',
        link: 'https://returnandearn.org.au/get-your-school-involved/',
      },
    ],
  },
  VIC: {
    scheme: {
      name: 'CDS Vic',
      started: '1 November 2023',
      finder: 'https://cdsvic.org.au/locations',
    },
    levy: {
      year: '2026–27',
      rates: '$177.19 a tonne for metropolitan councils and $88.42 for rural councils',
      source: 'https://epa.vic.gov.au/waste-levy',
    },
    bins: [
      {
        text: 'Every council is moving to the same four bins: red for rubbish, yellow for recycling, lime green for food and garden, and purple for glass.',
        source: 'https://www.vic.gov.au/standardising-household-recycling-across-victoria',
      },
    ],
    programs: [{ name: 'CDS Vic', link: 'https://cdsvic.org.au/' }],
  },
  QLD: {
    scheme: {
      name: 'Containers for Change',
      started: 'November 2018',
      finder: 'https://www.containersforchange.com.au/qld/where-to-return',
    },
    levy: {
      year: '2026–27',
      rates: '$135 or $100 a tonne, depending on the council’s levy zone',
      source:
        'https://www.qld.gov.au/environment/circular-economy-waste-reduction/disposal-levy/about/levy-rates',
    },
    bins: [],
    programs: [
      { name: 'Waste Education Queensland', link: 'https://wasteeducation-qld.org/' },
      {
        name: 'Containers for Change schools',
        link: 'https://www.containersforchange.com.au/qld/schools',
      },
    ],
  },
  WA: {
    scheme: {
      name: 'Containers for Change',
      started: 'October 2020',
      finder: 'https://www.containersforchange.com.au/wa/where-to-return',
    },
    levy: {
      year: '2026–27',
      rates: '$90 a tonne, for waste from the Perth metropolitan area',
      source:
        'https://www.wa.gov.au/service/environment/environment-information-services/waste-levy-rate-schedule',
    },
    bins: [
      {
        text: 'Perth and Peel councils are moving to three bins with FOGO, under the state’s waste strategy.',
        source:
          'https://www.wasteauthority.wa.gov.au/programs/view/food-organics-and-garden-organics',
      },
    ],
    programs: [
      {
        name: 'WasteSorted Schools',
        link: 'https://www.wastesorted.wa.gov.au/wastesorted-schools/wastesorted-schools-grants',
      },
      { name: 'Recycle Right WA', link: 'https://recycleright.wa.gov.au/' },
    ],
  },
  SA: {
    scheme: {
      name: 'Container deposit scheme',
      started: '1977, the first in Australia',
      finder: 'https://www.epa.sa.gov.au/environmental_info/container_deposit/collection-depots',
    },
    levyInfo: 'https://www.epa.sa.gov.au/business_and_industry/waste-levy',
    bins: [],
    programs: [
      { name: 'Wipe Out Waste', link: 'https://wipeoutwaste.com.au/what-is-wow' },
      { name: 'Which Bin', link: 'https://www.whichbin.sa.gov.au/' },
    ],
  },
  TAS: {
    scheme: {
      name: 'Recycle Rewards',
      started: '1 May 2025',
      finder: 'https://recyclerewards.com.au/where-to-return/',
    },
    levyInfo: 'https://nre.tas.gov.au/environment/waste-and-resource-recovery/landfill-levy',
    bins: [],
    programs: [
      {
        name: 'Schools and education programs',
        link: 'https://wrr.tas.gov.au/action-on-waste-and-resource-recovery/schools-and-education-programs',
      },
    ],
  },
  ACT: {
    scheme: {
      name: 'ACT container deposit scheme',
      started: 'June 2018',
      finder: 'https://actcds.org.au/return-points/',
    },
    bins: [],
    programs: [
      {
        name: 'Sustainable Schools Program',
        link: 'https://www.climatechoices.act.gov.au/schools-program',
      },
      { name: 'Recyclopaedia', link: 'https://www.cityservices.act.gov.au/recyclopaedia' },
    ],
  },
  NT: {
    scheme: {
      name: 'Container deposit scheme',
      started: '2012',
      finder: 'https://ntepa.nt.gov.au/your-environment/container-deposit-scheme/collection-depots',
    },
    bins: [],
    programs: [],
  },
};
