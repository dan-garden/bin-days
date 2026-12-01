import type { Faq } from '../content/faq.js';
import type { LocalFacts } from './index.js';
import { distanceText, FACILITY_KINDS, REFUND_POINT_KINDS, wasteText } from './text.js';

/**
 * Questions people search about a place's rubbish, answered from its facts: the nearest tip, where
 * to return containers, and how much waste it puts out. They join the place's other questions, so
 * they're on its page and in its FAQ structured data.
 */
export function localFaq(local: LocalFacts, stateName: string): Faq[] {
  const { where, council = where, facilities = [], refunds, waste } = local;
  const near = facilities[0]?.km !== undefined;
  const located = (place: { km?: number; address: string }) =>
    place.km === undefined ? place.address : `${place.address}, ${distanceText(place.km)} away`;
  const faq: Faq[] = [];
  const tips = facilities.filter((f) => f.kind === 'tip');
  if (tips.length)
    faq.push({
      question: near ? `Where is the nearest tip to ${where}?` : `Where are the tips in ${where}?`,
      answer: `${near ? 'The nearest' : 'They'} ${tips.length > 1 ? 'are' : 'is'} ${tips
        .slice(0, 3)
        .map(
          (tip) => `**${tip.name}** (${FACILITY_KINDS[tip.kind].toLowerCase()}, ${located(tip)})`,
        )
        .join(
          ' and ',
        )}. Check opening hours, fees and what each one takes with its operator before you go.`,
    });
  faq.push({
    question: `Where can I return containers for 10c ${near || refunds.points[0]?.km !== undefined ? 'near' : 'in'} ${where}?`,
    answer: [
      `${refunds.scheme} pays 10 cents for most empty drink cans, bottles and cartons.`,
      refunds.points.length
        ? `${refunds.points[0]?.km !== undefined ? 'The nearest refund points are' : 'Refund points here include'} ${refunds.points
            .slice(0, 3)
            .map(
              (point) =>
                `**${point.name}** (${REFUND_POINT_KINDS[point.kind].toLowerCase()}, ${located(point)})`,
            )
            .join(', ')}.`
        : '',
      `[Find every ${refunds.scheme} refund point](${refunds.finder}), with opening hours.`,
    ]
      .filter(Boolean)
      .join(' '),
  });
  if (waste)
    faq.push({
      question: `How much rubbish does ${council} recycle?`,
      answer: `${wasteText(waste, council, stateName)} Source: [${waste.source.name}](${waste.source.url}).`,
    });
  return faq;
}
