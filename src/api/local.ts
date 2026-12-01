import { escapeHtml } from '../content/markdown.js';
import type { LocalFacts } from '../places/index.js';
import {
  apartmentsText,
  chargeText,
  facilityText,
  homesText,
  mapLink,
  refundPointText,
  stateBinsText,
  stateWasteText,
  wasteText,
} from '../places/text.js';
import { link } from './render.js';

/**
 * A place's facts (src/places) as plain HTML, for the server's first paint and readers without
 * JavaScript. The UI shows the same facts in `LocalFacts.tsx`, in the same words.
 */
export function localHtml(local: LocalFacts, stateName: string): string[] {
  const { where, council = where } = local;
  const p = (text: string) => (text ? `<p>${escapeHtml(text)}</p>` : '');
  const list = (items: string[]) => `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`;
  const html: string[] = [];
  if (local.compare?.length)
    html.push(
      `<h2>How ${escapeHtml(council)}'s bins compare</h2>`,
      list(local.compare.map(escapeHtml)),
    );
  if (local.waste || local.homes) {
    html.push(`<h2>Rubbish in ${escapeHtml(where)}, by the numbers</h2>`);
    if (local.waste)
      html.push(
        p(wasteText(local.waste, council, stateName)),
        p(chargeText(local.waste, council)),
        `<p>Source: ${link(local.waste.source.url, local.waste.source.name)}.</p>`,
      );
    if (local.homes) html.push(p(homesText(local.homes, where)), p(apartmentsText(local.homes)));
  }
  if (local.facilities?.length)
    html.push(
      `<h2>Tips and drop-offs ${local.facilities[0]?.km === undefined ? 'in' : 'near'} ${escapeHtml(where)}</h2>`,
      list(
        local.facilities.map(
          (f) => `<strong>${escapeHtml(f.name)}</strong>: ${escapeHtml(facilityText(f))}`,
        ),
      ),
      '<p>Check opening hours, fees and what each one takes with its operator before you go. Locations: Geoscience Australia.</p>',
    );
  const { refunds } = local;
  html.push(
    `<h2>${escapeHtml(refunds.scheme)} refund points ${refunds.points[0]?.km === undefined ? 'in' : 'near'} ${escapeHtml(where)}</h2>`,
  );
  if (refunds.points.length)
    html.push(
      list(
        refunds.points.map(
          (point) =>
            `<strong>${link(point.link ?? mapLink(point), point.name)}</strong>: ${escapeHtml(refundPointText(point))}`,
        ),
      ),
    );
  html.push(
    `<p>${escapeHtml(refunds.scheme)} pays 10 cents for most empty drink containers${
      refunds.total && !refunds.points.length
        ? `, at ${refunds.total} refund points across ${escapeHtml(stateName)}`
        : ''
    }. ${link(refunds.finder, `Find every ${refunds.scheme} refund point`)}.</p>`,
  );
  if (local.bins || local.stateWaste) {
    html.push(`<h2>Bins in ${escapeHtml(where)}, by the numbers</h2>`);
    if (local.bins)
      html.push(
        p(stateBinsText(local.bins)),
        `<p>${link('/data/bin-collections', 'Compare every state')}</p>`,
      );
    if (local.stateWaste)
      html.push(
        p(stateWasteText(local.stateWaste, where)),
        `<p>Source: ${link(local.stateWaste.source.url, local.stateWaste.source.name)}.</p>`,
      );
  }
  if (local.state) {
    const { levy, levyInfo, bins, programs, scheme } = local.state;
    html.push(`<h2>Rubbish and recycling in ${escapeHtml(where)}</h2>`);
    html.push(
      list([
        `<strong>Container refunds:</strong> ${escapeHtml(scheme.name)}, since ${escapeHtml(scheme.started)}.`,
        ...(levy
          ? [
              `<strong>Landfill levy (${escapeHtml(levy.year)}):</strong> ${escapeHtml(levy.rates)}. ${link(levy.source, 'Source')}`,
            ]
          : levyInfo
            ? [`<strong>Landfill levy:</strong> ${link(levyInfo, `${where}'s waste levy`)}`]
            : []),
        ...bins.map((rule) => `${escapeHtml(rule.text)} ${link(rule.source, 'Source')}`),
      ]),
    );
    if (programs.length)
      html.push(
        `<h3>For schools and families</h3>`,
        list(programs.map((program) => link(program.link, program.name))),
      );
  }
  return html.filter(Boolean);
}
