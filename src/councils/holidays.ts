import type { CouncilHolidays } from '../core/holidays.js';
import type { LocalDate } from '../core/types.js';

const d = (date: string) => date as LocalDate;

const CHRISTMAS = { '2026-12-25': d('2026-12-26') };
const NEW_YEAR = { '2027-01-01': d('2027-01-02') };
const GOOD_FRIDAY = { '2027-03-26': d('2027-03-27') };
const THREE = ['Christmas Day', "New Year's Day", 'Good Friday'];

/**
 * What councils say about bin collections on public holidays, each from its own website, checked
 * 2026-12-12. Only what a council states: a council not listed, or a holiday it doesn't cover,
 * gets "may move, check your council". Moves are worked out from a council's stated rule only
 * where every case is a Friday collection going to the Saturday. Recheck each December.
 */
export const COUNCIL_HOLIDAYS: Readonly<Record<string, CouncilHolidays>> = {
  'qld/brisbane': {
    source:
      'https://www.brisbane.qld.gov.au/bins-waste-and-recycling/waste-and-recycling-bins/bin-collections',
    normal: 'always',
  },
  'qld/moreton-bay': {
    source: 'https://www.moretonbay.qld.gov.au/Services/Waste-Recycling/Collections/Help-With-Bins',
    normal: 'always',
  },
  'qld/toowoomba': {
    source:
      'https://www.tr.qld.gov.au/Waste-and-water/Waste-and-recycling/Your-waste-bins-%E2%80%93-general-recycling-and-green-waste',
    normal: 'always',
  },
  'nsw/sydney': {
    source:
      'https://www.cityofsydney.nsw.gov.au/waste-recycling-services/find-my-bin-collection-day',
    normal: 'always',
  },
  'vic/knox': { source: 'https://www.knox.vic.gov.au/holiday-service-changes', normal: 'always' },
  'vic/mornington-peninsula': {
    source: 'https://www.mornpen.vic.gov.au/Your-Property/Rubbish-Recycling/Bins/Household-rubbish',
    normal: 'always',
  },
  'vic/macedon-ranges': {
    // "Please put your bins out as usual", though it may be collected as late as Saturday.
    source:
      'https://www.mrsc.vic.gov.au/files/assets/public/v/11/pozi-files/bin-calendars/bin-calendar-2b.pdf',
    normal: { from: d('2026-12-25'), to: d('2026-12-25') },
  },
  'vic/melbourne': {
    source: 'https://www.melbourne.vic.gov.au/bins-and-collections',
    normal: 'always',
    except: ['Christmas Day', 'Good Friday'],
    moves: { ...CHRISTMAS, ...GOOD_FRIDAY },
  },
  'vic/hume': {
    source: 'https://www.hume.vic.gov.au/Residents/Waste/Know-my-bin-day',
    normal: 'always',
    except: ['Christmas Day', "New Year's Day", 'Anzac Day'],
    moves: { ...CHRISTMAS, ...NEW_YEAR },
  },
  'act/canberra': {
    source: 'https://www.act.gov.au/service-availability',
    normal: { from: d('2026-12-21'), to: d('2027-01-03') },
    moves: CHRISTMAS,
  },
  'tas/hobart': {
    source: 'https://www.hobartcity.com.au/Services/Waste-and-recycling/When-is-my-bin-collected',
    normal: 'always',
    except: ['Christmas Day'],
    moves: CHRISTMAS,
  },
  'sa/tea-tree-gully': {
    source: 'https://www.teatreegully.sa.gov.au/services/bins-and-waste/bin-collection-days',
    normal: 'always',
    except: THREE,
    moves: { ...CHRISTMAS, ...NEW_YEAR, ...GOOD_FRIDAY },
  },
  'sa/mitcham': {
    source:
      'https://www.mitchamcouncil.sa.gov.au/__data/assets/pdf_file/0037/1947349/2026-Mitcham-Kerbside-Calendar-Revised.pdf',
    moves: CHRISTMAS,
  },
  'wa/stirling': {
    source:
      'https://www.stirling.wa.gov.au/waste-and-environment/waste-and-recycling/bin-collections',
    normal: 'always',
    except: THREE,
    moves: { ...CHRISTMAS, ...NEW_YEAR, ...GOOD_FRIDAY },
  },
  'wa/joondalup': {
    source:
      'https://www.joondalup.wa.gov.au/residents/waste-and-recycling/residential-bin-collections',
    normal: 'always',
    except: THREE,
    moves: { ...CHRISTMAS, ...NEW_YEAR, ...GOOD_FRIDAY },
  },
  'wa/kwinana': {
    source:
      'https://www.kwinana.wa.gov.au/property-and-pets/waste-and-recycling/your-bins-and-collection-day',
    normal: 'always',
    except: THREE,
    moves: { ...CHRISTMAS, ...NEW_YEAR, ...GOOD_FRIDAY },
  },
};
