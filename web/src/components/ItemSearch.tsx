import { Autocomplete, Group, Text } from '@mantine/core';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { track } from '../analytics.js';
import { type ItemMatch, searchItems } from '../api.js';
import { LID_PAINT } from '../lib.js';

const PAUSE_MS = 150;
/** A search counts as finding nothing once typing has stopped this long. */
const REPORT_AFTER_MS = 1500;

/** Each bin as an item's answer names it, with its usual lid colour. */
const BIN: Record<ItemMatch['bin'], [string, string]> = {
  recycling: ['Recycling', LID_PAINT.yellow!],
  general: ['General waste', LID_PAINT.red!],
  organics: ['Organics', LID_PAINT.lime!],
  glass: ['Glass', LID_PAINT.purple!],
  none: ['Drop-off, not a bin', '#868e96'],
};

/** "Which bin does it go in?": type an item, get its page. */
export function ItemSearch() {
  const [value, setValue] = useState('');
  const [items, setItems] = useState<ItemMatch[]>([]);
  // What the shown results were found for, so "nothing found" waits for the answer.
  const [answered, setAnswered] = useState('');

  useEffect(() => {
    const query = value.trim();
    if (query.length < 2) {
      setItems([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      searchItems(query, controller.signal).then(
        (found) => {
          setItems(found);
          setAnswered(query);
        },
        () => {},
      );
    }, PAUSE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  // A search that found nothing, once typing has stopped: what to add next. Never anything that
  // could be an address, phone number or email: nothing with a digit or an @ is sent.
  const reported = useRef(new Set<string>());
  useEffect(() => {
    const term = value.trim().toLowerCase().slice(0, 40);
    if (term.length < 2 || answered !== value.trim() || items.length) return;
    if (reported.current.has(term) || /\d|@/.test(term)) return;
    const timer = setTimeout(() => {
      reported.current.add(term);
      track('search', { search_term: term, results: 0 });
    }, REPORT_AFTER_MS);
    return () => clearTimeout(timer);
  }, [answered, items, value]);

  // The answer page is on this site, wherever the API says it's served from.
  const open = (item: ItemMatch | undefined) => {
    if (item) location.assign(new URL(item.url).pathname);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    open(items.find((item) => item.name === value) ?? items[0]);
  };

  return (
    <search className="item-search">
      <form onSubmit={submit}>
        <Autocomplete
          size="md"
          radius="xl"
          label="Search for an item"
          placeholder="Try pizza box, batteries or wrapping paper"
          value={value}
          onChange={setValue}
          data={items.map((item) => item.name)}
          filter={({ options }) => options}
          onOptionSubmit={(name) => open(items.find((item) => item.name === name))}
          autoComplete="off"
          data-1p-ignore
          data-lpignore="true"
          renderOption={({ option }) => {
            const item = items.find((i) => i.name === option.value);
            const [bin, colour] = BIN[item?.bin ?? 'none'];
            return (
              <Group gap="xs" wrap="nowrap">
                <span
                  className="item-search-lid"
                  style={{ background: colour }}
                  aria-hidden="true"
                />
                <div>
                  <Text size="sm">{option.value}</Text>
                  <Text size="xs" c="dimmed">
                    {bin}
                  </Text>
                </div>
              </Group>
            );
          }}
        />
        {answered && answered === value.trim() && !items.length && (
          <Text size="sm" c="dimmed" mt={6} role="status">
            Nothing found yet. Browse the list below, or check your council's website.
          </Text>
        )}
      </form>
    </search>
  );
}
