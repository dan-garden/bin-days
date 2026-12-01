import { Anchor, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import type { LocalFacts as Facts } from '../../../src/places/index.js';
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
} from '../../../src/places/text.js';
import { Outbound } from './Outbound.js';

/**
 * What's particular to a state, council or suburb about rubbish and recycling (src/places): how its
 * bins compare, its waste by the numbers, its homes, its tips and drop-offs, and where to return
 * containers. The server's page says the same in the same words (src/api/local.ts).
 */
export function LocalFacts({ local, stateName }: { local: Facts; stateName: string }) {
  const { where, council = where, waste, homes, facilities, refunds, state } = local;
  const near = (list: Array<{ km?: number }> | undefined) =>
    list?.[0]?.km === undefined ? 'in' : 'near';
  return (
    <section className="coverage local-facts">
      {(local.bins || local.stateWaste) && (
        <Stack gap="sm" mb="xl">
          <Title order={2}>Bins in {where}, by the numbers</Title>
          <dl className="stat-tiles">
            {local.bins && (
              <>
                <Tile value={String(local.bins.councils)} label="councils covered" />
                <Tile
                  value={share(local.bins.weeklyGeneral, local.bins.councils)}
                  label="collect general waste weekly"
                />
                <Tile
                  value={share(local.bins.fogo, local.bins.councils)}
                  label="take food scraps (FOGO)"
                />
              </>
            )}
            {local.stateWaste && (
              <Tile value={`${local.stateWaste.perPerson} kg`} label="kerbside waste per person" />
            )}
          </dl>
          {local.bins && (
            <Text>
              {stateBinsText(local.bins)}{' '}
              <Anchor href="/data/bin-collections">Compare every state</Anchor>
            </Text>
          )}
          {local.stateWaste && (
            <Text>
              {stateWasteText(local.stateWaste, where)}{' '}
              <Text span size="sm" c="dimmed">
                Source:{' '}
                <Outbound href={local.stateWaste.source.url} inherit>
                  {local.stateWaste.source.name}
                </Outbound>
                .
              </Text>
            </Text>
          )}
        </Stack>
      )}

      {(waste || homes) && (
        <Stack gap="sm" mb="xl">
          <Title order={2}>Rubbish in {where}, by the numbers</Title>
          <dl className="stat-tiles">
            {waste && (
              <>
                <Tile
                  value={`${waste.perPerson} kg`}
                  label={`kerbside waste per person (${stateName}: ${waste.state.perPerson} kg)`}
                />
                <Tile
                  value={`${waste.recycled}%`}
                  label={`recycled or composted (${stateName}: ${waste.state.recycled}%)`}
                />
                {waste.charge ? (
                  <Tile value={`$${waste.charge}`} label="yearly waste charge for a house" />
                ) : null}
              </>
            )}
            {homes && <Tile value={`${homes.apartments}%`} label="of homes are apartments" />}
          </dl>
          {waste && (
            <Text>
              {wasteText(waste, council, stateName)} {chargeText(waste, council)}{' '}
              <Text span size="sm" c="dimmed">
                Source:{' '}
                <Outbound href={waste.source.url} inherit>
                  {waste.source.name}
                </Outbound>
                .
              </Text>
            </Text>
          )}
          {homes && (
            <Text>
              {homesText(homes, where)} {apartmentsText(homes)}
            </Text>
          )}
        </Stack>
      )}

      {local.compare?.length ? (
        <Stack gap="xs" mb="xl">
          <Title order={2}>How {council}'s bins compare</Title>
          <ul className="local-list">
            {local.compare.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Stack>
      ) : null}

      <SimpleGrid cols={{ base: 1, sm: facilities?.length ? 2 : 1 }} spacing="xl">
        {facilities?.length ? (
          <Stack gap="xs">
            <Title order={2} size="h3">
              Tips and drop-offs {near(facilities)} {where}
            </Title>
            <ul className="local-list places">
              {facilities.map((facility) => (
                <li key={`${facility.name}${facility.latitude}`}>
                  <Outbound href={mapLink(facility)} fw={700}>
                    {facility.name}
                  </Outbound>
                  <Text size="sm" c="dimmed">
                    {facilityText(facility)}
                  </Text>
                </li>
              ))}
            </ul>
            <Text size="xs" c="dimmed">
              Check opening hours, fees and what each one takes with its operator before you go.
              Locations: Geoscience Australia.
            </Text>
          </Stack>
        ) : null}
        <Stack gap="xs">
          <Title order={2} size="h3">
            {refunds.scheme} refund points {near(refunds.points)} {where}
          </Title>
          {refunds.points.length > 0 && (
            <ul className="local-list places">
              {refunds.points.map((point) => (
                <li key={`${point.name}${point.latitude}`}>
                  <Outbound href={point.link ?? mapLink(point)} fw={700}>
                    {point.name}
                  </Outbound>
                  <Text size="sm" c="dimmed">
                    {refundPointText(point)}
                  </Text>
                </li>
              ))}
            </ul>
          )}
          <Text size="sm">
            {refunds.scheme} pays 10 cents for most empty drink containers
            {refunds.total && !refunds.points.length
              ? `, at ${refunds.total} refund points across ${stateName}`
              : ''}
            . <Outbound href={refunds.finder}>Find every {refunds.scheme} refund point</Outbound>.
          </Text>
        </Stack>
      </SimpleGrid>

      {state && (
        <Stack gap="xs" mt="xl">
          <Title order={2}>Rubbish and recycling in {where}</Title>
          <ul className="local-list">
            <li>
              <strong>Container refunds:</strong> {state.scheme.name}, since {state.scheme.started}.
            </li>
            {state.levy ? (
              <li>
                <strong>Landfill levy ({state.levy.year}):</strong> {state.levy.rates}.{' '}
                <Outbound href={state.levy.source}>Source</Outbound>
              </li>
            ) : state.levyInfo ? (
              <li>
                <strong>Landfill levy:</strong>{' '}
                <Outbound href={state.levyInfo}>{where}'s waste levy</Outbound>
              </li>
            ) : null}
            {state.bins.map((rule) => (
              <li key={rule.text}>
                {rule.text} <Outbound href={rule.source}>Source</Outbound>
              </li>
            ))}
          </ul>
          {state.programs.length > 0 && (
            <>
              <Title order={3} size="h4">
                For schools and families
              </Title>
              <ul className="local-list">
                {state.programs.map((program) => (
                  <li key={program.link}>
                    <Outbound href={program.link}>{program.name}</Outbound>
                  </li>
                ))}
              </ul>
              <Anchor href="/guides/kids" size="sm">
                Bins and recycling for kids
              </Anchor>
            </>
          )}
        </Stack>
      )}
    </section>
  );
}

const share = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;

function Tile({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
