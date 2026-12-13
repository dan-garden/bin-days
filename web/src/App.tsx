import {
  Alert,
  Anchor,
  Breadcrumbs,
  Button,
  Container,
  Group,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { AnimatePresence, m } from 'motion/react';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { pageHeading, STATE_NAMES, shortCouncilName } from '../../src/councils/names.js';
import { track } from './analytics.js';
import {
  ApiError,
  type BinDaysResult,
  type CouncilLink,
  getCollections,
  getCouncils,
  pageData,
} from './api.js';
import { AddressForm } from './components/AddressForm.js';
import { ArticleBody } from './components/ArticleBody.js';
import { BinIcon } from './components/BinIcon.js';
import { CouncilAbout } from './components/CouncilAbout.js';
import { Faq } from './components/Faq.js';
import { HomeDirectory } from './components/HomeDirectory.js';
import { LocalFacts } from './components/LocalFacts.js';
import { Outbound } from './components/Outbound.js';
import { PlaceWhichBin } from './components/PlaceWhichBin.js';
import { StateDirectory } from './components/StateDirectory.js';
import { ThemeToggle } from './components/ThemeToggle.js';

/** The last address submitted, so a returning visitor sees their bins straight away. */
const REMEMBERED = 'bin-days:address';
const REPO = 'https://github.com/dan-garden/bin-days';
/** The site's own pages, linked from every page's footer. */
const SITE_LINKS = [
  ['/guides', 'Guides'],
  ['/which-bin', 'Which bin?'],
  ['/data/bin-collections', 'Data'],
  ['/docs', 'API'],
  ['/about', 'About'],
  ['/privacy', 'Privacy'],
  ['/contact', 'Contact'],
] as const;

/** The council that address turned out to be in, so it is only re-run where it belongs. */
const REMEMBERED_COUNCIL = 'bin-days:council';

function stored(key: string): string {
  try {
    return localStorage.getItem(key) ?? '';
  } catch {
    return ''; // storage can be blocked, e.g. in private windows
  }
}

function store(key: string, value: string) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {}
}

// The result view (and the tooltip code it brings) is only needed once an address is looked up.
const Result = lazy(() =>
  import('./components/Result.js').then((module) => ({ default: module.Result })),
);

/** Set when this is a council's landing page, e.g. `/bin-days/qld/brisbane`. */
const page = pageData();

/** A written page (a guide, about, privacy, contact) rather than a place to look an address up. */
const article = page.article;
const isHome = !page.council && !page.state && !article;
/** A shared link names its own address, which is looked up without replacing the visitor's own. */
const shared = page.address;

/**
 * The remembered address, if this page is where a returning visitor would want
 * it looked up again: the home page, or the page of the council it is in.
 * Anywhere else they came to look at something different.
 */
function returningTo(): string {
  const belongsHere = isHome || (!!page.council && stored(REMEMBERED_COUNCIL) === page.council.id);
  return belongsHere ? stored(REMEMBERED) : '';
}
const heading = pageHeading(page);
/** The breadcrumb after the home page, as the server worked it out; the last step is this page. */
const trail = page.trail ?? [];

type Lookup =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; result: BinDaysResult }
  | { status: 'failed'; error: ApiError };

export function App() {
  const [address, setAddress] = useState(shared ?? returningTo);
  // A page that looks an address up as it opens starts out loading, and holds back what goes
  // below the answer until the answer is in, so nothing on screen jumps down when it arrives.
  const [lookup, setLookup] = useState<Lookup>(() =>
    address ? { status: 'loading' } : { status: 'idle' },
  );
  const [opening, setOpening] = useState(!!address);
  // Until the answer (or the error) is on screen, not just back from the server.
  const holding = opening;
  // With an answer to show, the welcome folds away so the street comes up the screen. A shared
  // link starts that way, as the server painted it.
  const folded = !!shared || lookup.status === 'done';
  useEffect(() => {
    if (lookup.status === 'failed') setOpening(false);
  }, [lookup.status]);
  // The server puts the council list in the page; it is only fetched if that is missing.
  const [councils, setCouncils] = useState<CouncilLink[]>(page.councils ?? []);
  const request = useRef<AbortController>(null);

  /** Look an address up. `how` it came in is only counted, in analytics. */
  const find = useCallback(
    async (submitted: string, remember = true, addressId?: string, how = 'typed') => {
      request.current?.abort();
      const controller = new AbortController();
      request.current = controller;
      // Remembered on submit only, never while typing.
      if (remember) store(REMEMBERED, submitted);
      setAddress(submitted);
      setLookup({ status: 'loading' });
      try {
        const result = await getCollections(submitted, controller.signal, addressId);
        setLookup({ status: 'done', result });
        if (remember) store(REMEMBERED_COUNCIL, result.council.id);
        // The suburb and postcode, never the street: Google Analytics mustn't get a home's address.
        const { suburb, postcode } = result.address.parts;
        track('bin_lookup', {
          council: result.council.id,
          state: result.council.state,
          how,
          ...(suburb
            ? { suburb: suburb.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) }
            : {}),
          ...(postcode ? { postcode } : {}),
        });
      } catch (error) {
        if (controller.signal.aborted) return;
        const failure =
          error instanceof ApiError ? error : new ApiError('Something went wrong', 'INTERNAL');
        setLookup({ status: 'failed', error: failure });
        track('lookup_failed', { reason: failure.code, how });
      }
    },
    [],
  );

  const clear = useCallback(() => {
    request.current?.abort();
    store(REMEMBERED, '');
    store(REMEMBERED_COUNCIL, '');
    setAddress('');
    setLookup({ status: 'idle' });
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once, for the address remembered from last time.
  useEffect(() => {
    if (address) find(address, !shared, undefined, shared ? 'shared link' : 'remembered');
    if (!page.councils && !page.council) getCouncils().then(setCouncils, () => {});
  }, []);

  const located = lookup.status === 'done' ? lookup.result.address : undefined;
  // Once an address is looked up, the page is about that address's council. Before
  // that it is about the council whose page this is, or about finding one.
  const answered = lookup.status === 'done' ? lookup.result.council : undefined;
  const council = answered ?? page.council;
  // The looked-up address, or until there is one, the suburb whose page this is.
  const pin = useMemo(
    () =>
      located?.latitude != null && located.longitude != null
        ? { latitude: located.latitude, longitude: located.longitude }
        : page.suburb,
    [located?.latitude, located?.longitude],
  );

  return (
    <Container size="md" className="page">
      <header className="topbar">
        <Anchor href="/" c="inherit" underline="never">
          <Group gap={8}>
            {/* The favicon, 25px so the name sits where the server's first paint put it. */}
            <img src="/favicon.svg" alt="" width={25} height={25} className="brand-mark" />
            <Text fw={700} size="lg">
              Bin Days
            </Text>
          </Group>
        </Anchor>
        <Group gap="md">
          <Anchor href="/guides" c="inherit" size="sm" underline="hover">
            Guides
          </Anchor>
          <Anchor href="/which-bin" c="inherit" size="sm" underline="hover" visibleFrom="sm">
            Which bin?
          </Anchor>
          <Anchor
            href={isHome ? '#coverage' : '/#coverage'}
            c="inherit"
            size="sm"
            underline="hover"
          >
            Councils
          </Anchor>
          {/* On a phone, the guides matter more than the API; the footer links both. */}
          <Outbound href="/docs" c="inherit" size="sm" underline="hover" visibleFrom="xs">
            API
          </Outbound>
          <Outbound href={REPO} c="inherit" aria-label="Source code on GitHub" lh={0}>
            <GitHubIcon />
          </Outbound>
          <ThemeToggle />
        </Group>
      </header>

      <main>
        {trail.length > 0 && (
          <Breadcrumbs className="trail" separator="›" aria-label="Breadcrumb">
            <Anchor href="/" size="sm">
              Bin Days
            </Anchor>
            {trail.map((step, index) =>
              index < trail.length - 1 ? (
                <Anchor key={step.path} href={step.path} size="sm">
                  {step.name}
                </Anchor>
              ) : (
                <Text key={step.path} size="sm" c="dimmed" aria-current="page">
                  {step.name}
                </Text>
              ),
            )}
          </Breadcrumbs>
        )}
        <section
          className={[
            'hero',
            !isHome && 'hero-compact',
            folded && 'hero-answered',
            page.hero && `hero-${page.hero}`,
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {/* A page that opens with its answer draws only that answer's bins. */}
          {!page.hero && (
            <m.div
              className="hero-bins"
              initial="hidden"
              animate="shown"
              variants={{ shown: { transition: { staggerChildren: 0.09 } } }}
            >
              {(['general', 'recycling', 'organics', 'glass'] as const).map((type, index) => (
                <m.div
                  key={type}
                  variants={{
                    hidden: { opacity: 0, y: 30, scale: 0.7 },
                    shown: {
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      transition: { type: 'spring', stiffness: 300, damping: 18 },
                    },
                  }}
                >
                  <BinIcon type={type} size={76} greet={0.7 + index * 0.16} />
                </m.div>
              ))}
            </m.div>
          )}
          {/* No entrance animation: the server already painted this heading in the same place. */}
          <div>
            <Title className="hero-title">{heading.title}</Title>
            {heading.lede && (
              <Text className="hero-lede" c="dimmed">
                {heading.lede}
              </Text>
            )}
            {!article && (
              <AddressForm
                address={address}
                loading={lookup.status === 'loading'}
                onSubmit={(text, addressId) =>
                  find(text, true, addressId, addressId ? 'picked' : 'typed')
                }
                onClear={clear}
              />
            )}
          </div>
        </section>

        {article ? (
          <ArticleBody article={article} />
        ) : (
          <>
            <section className="result" aria-live="polite">
              <AnimatePresence mode="wait">
                {lookup.status === 'loading' && (
                  <m.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <Skeleton h={14} w="60%" mb="lg" />
                    <Skeleton h={190} radius="xl" />
                  </m.div>
                )}
                {lookup.status === 'done' && (
                  <Suspense key={lookup.result.address.matched} fallback={null}>
                    <Result result={lookup.result} onShown={() => setOpening(false)} />
                  </Suspense>
                )}
                {lookup.status === 'failed' && (
                  <m.div
                    key="failed"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    <Failure
                      error={lookup.error}
                      onPick={(near) => find(near, true, undefined, 'near miss')}
                    />
                  </m.div>
                )}
              </AnimatePresence>
            </section>

            {!holding && council && (
              <CouncilAbout
                // A different council gets a fresh map rather than a flight across the country.
                key={council.id}
                council={council}
                nearby={council.id === page.council?.id ? (page.nearby ?? []) : []}
                pin={pin}
                // The page's own suburb, bins and links, unless a lookup has moved on to another council.
                {...(council.id === page.council?.id
                  ? { suburb: page.suburb, suburbs: page.suburbs ?? [], bins: page.bins ?? [] }
                  : {})}
              />
            )}
            {!holding && page.local && council && council.id === page.council?.id && (
              <LocalFacts local={page.local} stateName={STATE_NAMES[council.state]} />
            )}
            {!holding && page.whichBin && council && council.id === page.council?.id && (
              <PlaceWhichBin
                items={page.whichBin}
                where={page.suburb?.name ?? shortCouncilName(council.name)}
              />
            )}
            {!holding && page.faq && council?.id === page.council?.id && <Faq faq={page.faq} />}
            {/* Browsing for a council: the whole section before a lookup, a short list after one.
                A council's own page leaves it out and links to its state instead. */}
            {holding ? null : page.state ? (
              <>
                <StateDirectory state={page.state} councils={councils} compact={!!council} />
                {page.local && !council && (
                  <LocalFacts local={page.local} stateName={STATE_NAMES[page.state]} />
                )}
              </>
            ) : (
              !page.council && <HomeDirectory councils={councils} compact={!!council} />
            )}
          </>
        )}
      </main>

      <footer className="footer" hidden={holding}>
        <Text size="sm" c="dimmed">
          Dates come from each council's published calendar. Check with your council around public
          holidays. Bin Days is free and open:{' '}
          <Outbound href="/docs" inherit>
            use the API
          </Outbound>{' '}
          or{' '}
          <Outbound href={REPO} inherit>
            read the code
          </Outbound>
          . Made by{' '}
          <Outbound href="https://github.com/dan-garden" inherit>
            Dan Garden
          </Outbound>
          .
        </Text>
        <Group gap="md" mt="sm">
          {SITE_LINKS.map(([href, name]) => (
            <Anchor key={href} href={href} size="sm" c="dimmed">
              {name}
            </Anchor>
          ))}
        </Group>
      </footer>
    </Container>
  );
}

const FAILURE_TITLES: Record<string, string> = {
  ADDRESS_NOT_FOUND: "We couldn't find that address",
  COUNCIL_NOT_SUPPORTED: "That council isn't covered yet",
  INVALID_INPUT: "That doesn't look like a street address",
  OFFLINE: "Can't connect",
};

function Failure({ error, onPick }: { error: ApiError; onPick: (address: string) => void }) {
  const unsupported = error.code === 'COUNCIL_NOT_SUPPORTED';
  return (
    <Alert
      radius="lg"
      color={unsupported ? 'yellow' : 'red'}
      title={FAILURE_TITLES[error.code] ?? "The council's site isn't answering"}
    >
      <Stack gap="sm" align="flex-start">
        <Text size="sm">{error.message}</Text>
        {error.suggestions.length > 0 && (
          <>
            <Text size="sm" fw={600}>
              Did you mean:
            </Text>
            <Group gap="xs">
              {error.suggestions.map((suggestion) => (
                <Button
                  key={suggestion}
                  variant="default"
                  size="xs"
                  radius="xl"
                  onClick={() => onPick(suggestion)}
                >
                  {suggestion}
                </Button>
              ))}
            </Group>
          </>
        )}
        {unsupported && (
          <Anchor href="#coverage" size="sm" c="inherit" underline="always">
            See which councils are covered
          </Anchor>
        )}
      </Stack>
    </Alert>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 16 16" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}
