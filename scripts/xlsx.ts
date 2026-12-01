/**
 * Reads one sheet of an Excel (.xlsx) file as rows of text, for the build scripts. An .xlsx file is
 * a zip of XML files; this unzips the parts it needs with the system's `unzip` command rather than
 * adding a spreadsheet library for a few build-time reads.
 */
import { execFileSync } from 'node:child_process';

const part = (file: string, path: string) =>
  execFileSync('unzip', ['-p', file, path], { maxBuffer: 256 * 1024 * 1024 }).toString('utf8');

const unescapeXml = (text: string) =>
  text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/&amp;/g, '&');

/** "AB" → 27: a column's letters as a number from 0. */
const columnIndex = (letters: string) =>
  [...letters].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0) - 1;

export function readSheet(file: string, sheet: string): string[][] {
  const workbook = part(file, 'xl/workbook.xml');
  const id = new RegExp(
    `<sheet [^>]*name="${sheet.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*r:id="([^"]+)"`,
  ).exec(workbook)?.[1];
  if (!id) throw new Error(`${file} has no sheet "${sheet}"`);
  const target = new RegExp(`Id="${id}"[^>]*Target="([^"]+)"|Target="([^"]+)"[^>]*Id="${id}"`).exec(
    part(file, 'xl/_rels/workbook.xml.rels'),
  );
  const path = `xl/${(target?.[1] ?? target?.[2] ?? '').replace(/^\/?xl\//, '')}`;
  let strings: string[] = [];
  try {
    strings = [...part(file, 'xl/sharedStrings.xml').matchAll(/<si>([\s\S]*?)<\/si>/g)].map(
      ([, si]) =>
        unescapeXml(
          [...(si ?? '').matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(([, t]) => t).join(''),
        ),
    );
  } catch {} // a workbook with no text cells has no shared strings
  return [...part(file, path).matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map(([, row]) => {
    const cells: string[] = [];
    for (const [, ref, attributes, body] of (row ?? '').matchAll(
      /<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g,
    )) {
      const raw =
        /<v>([\s\S]*?)<\/v>/.exec(body ?? '')?.[1] ??
        /<t[^>]*>([\s\S]*?)<\/t>/.exec(body ?? '')?.[1] ??
        '';
      cells[columnIndex(ref ?? 'A')] = / t="s"/.test(attributes ?? '')
        ? (strings[Number(raw)] ?? '')
        : unescapeXml(raw);
    }
    return Array.from(cells, (cell) => cell ?? '');
  });
}
