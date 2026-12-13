import { Anchor, Group, Stack, Text, Title } from '@mantine/core';
import type { PageData } from '../../../src/api/site.js';

/**
 * Common items and which of the council's bins each goes in, linking to each item's page. The
 * server's page says the same (`whichBinHtml` in src/api/pages.ts).
 */
export function PlaceWhichBin({
  items,
  where,
}: {
  items: NonNullable<PageData['whichBin']>;
  where: string;
}) {
  return (
    <section className="faq">
      <Stack gap="sm">
        <Title order={2} size="h3">
          Which bin? In {where}
        </Title>
        <ul className="place-which-bin">
          {items.map((item) => (
            <li key={item.path}>
              <Group gap="xs" wrap="nowrap" align="flex-start">
                <span
                  className="item-search-lid"
                  style={{ background: item.bin?.colour ?? '#868e96' }}
                  aria-hidden="true"
                />
                <div>
                  <Anchor href={item.path} fw={600}>
                    {item.name}
                  </Anchor>
                  <Text size="sm">{item.bin ? item.bin.name : 'Not in a kerbside bin'}</Text>
                  {item.note && (
                    <Text size="xs" c="dimmed">
                      {item.note}
                    </Text>
                  )}
                </div>
              </Group>
            </li>
          ))}
        </ul>
        <Anchor href="/which-bin" size="sm">
          More items: which bin does it go in?
        </Anchor>
      </Stack>
    </section>
  );
}
