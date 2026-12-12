import { Button, Checkbox, Group, Stack, Text, TextInput, Title } from '@mantine/core';
import { useState } from 'react';
import { addressPath, calendarPath } from '../../../src/councils/names.js';
import { track } from '../analytics.js';

/** The hour of the evening before that the calendar reminds at. */
const REMINDER_HOUR = 18;

/**
 * Ways to keep a result: subscribe to its bin days in a calendar, which then
 * keeps itself up to date, or pass the address's link on.
 */
export function SaveAndShare({ address }: { address: string }) {
  const [remind, setRemind] = useState(true);
  const path = calendarPath(address, remind ? REMINDER_HOUR : undefined);
  // Calendar apps subscribe to a `webcal:` address, and fetch it again every so often. Google's
  // own subscribe link takes the same address as `cid` (undocumented, but the form that works).
  const feed = `webcal://${location.host}${path}`;
  const google = `https://calendar.google.com/calendar/render?${new URLSearchParams({ cid: feed })}`;
  // Outlook on the web and Android calendar apps can't open a `webcal:` link: they take a pasted one.
  const [link, setLink] = useState<'copied' | 'shown'>();
  const copyFeed = async () => {
    track('add_to_calendar', { calendar: 'copied link', reminder: remind });
    try {
      await navigator.clipboard.writeText(location.origin + path);
      setLink('copied');
    } catch {
      // No clipboard (blocked, or an older browser): show the link to copy by hand.
      setLink('shown');
    }
  };

  return (
    <Stack gap="xs">
      <Title order={3} size="h4">
        Save and share
      </Title>
      <div className="action-card">
        <div>
          <Text fw={600}>Add to your calendar</Text>
          <Text size="sm" c="dimmed">
            A year of bin days that updates itself when dates change, or a calendar to print for the
            fridge.
          </Text>
        </div>
        <Group gap="xs">
          <Button
            component="a"
            href={feed}
            onClick={() =>
              track('add_to_calendar', { calendar: 'apple or outlook', reminder: remind })
            }
            variant="default"
            radius="xl"
            leftSection={<CalendarIcon />}
          >
            Apple or Outlook app
          </Button>
          <Button
            component="a"
            href={google}
            onClick={() => track('add_to_calendar', { calendar: 'google', reminder: remind })}
            target="_blank"
            rel="noopener"
            variant="default"
            radius="xl"
            leftSection={<CalendarIcon />}
          >
            Google Calendar
          </Button>
          <Button variant="default" radius="xl" onClick={copyFeed} leftSection={<LinkIcon />}>
            {link === 'copied' ? 'Link copied' : 'Copy calendar link'}
          </Button>
          <Button
            component="a"
            href={`/print?${new URLSearchParams({ address })}`}
            onClick={() => track('add_to_calendar', { calendar: 'print', reminder: false })}
            target="_blank"
            rel="noopener"
            variant="default"
            radius="xl"
            leftSection={<PrintIcon />}
          >
            Print or PDF
          </Button>
        </Group>
        {link && (
          <Stack gap={6} className="action-card-wide" role="status">
            {link === 'shown' && (
              <TextInput
                readOnly
                aria-label="Calendar link"
                value={location.origin + path}
                onFocus={(event) => event.currentTarget.select()}
              />
            )}
            <Text size="sm">
              Outlook on the web: Calendar, Add calendar, Subscribe from web, then paste. Android:
              paste it into an app such as ICSx⁵.
            </Text>
          </Stack>
        )}
        <Text size="sm" c="dimmed" className="action-card-wide">
          Google Calendar on Android: after adding it, open the app's Settings, tap the new calendar
          and turn on Sync. New calendars can take a few hours to fill in.
        </Text>
        <Checkbox
          className="action-card-wide"
          size="sm"
          label="Remind me at 6 pm the evening before"
          checked={remind}
          onChange={(event) => setRemind(event.currentTarget.checked)}
          description={
            remind &&
            'Apple: turn off “Remove alarms” when you subscribe. Google ignores this, so set a notification for the calendar in its settings.'
          }
        />
      </div>
      <div className="action-card">
        <div>
          <Text fw={600}>Share this address</Text>
          <Text size="sm" c="dimmed">
            A link that opens straight to these bin days.
          </Text>
        </div>
        <ShareButton address={address} />
      </div>
    </Stack>
  );
}

/** Hands the address's link to the phone's share sheet, or copies it where there isn't one. */
function ShareButton({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = location.origin + addressPath(address);
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Bin Days', url });
        track('share', { method: 'share sheet', content_type: 'address link' });
        return;
      }
      await navigator.clipboard.writeText(url);
      track('share', { method: 'copy link', content_type: 'address link' });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {} // the visitor closed the share sheet
  };
  return (
    <Button variant="default" radius="xl" leftSection={<ShareIcon />} onClick={share}>
      {copied ? 'Link copied' : 'Share link'}
    </Button>
  );
}

/** A small line icon, sized to sit beside a button's label. */
function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function CalendarIcon() {
  return (
    <Icon>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </Icon>
  );
}

function ShareIcon() {
  return (
    <Icon>
      <path d="M12 15V3M8 7l4-4 4 4M5 12v6a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-6" />
    </Icon>
  );
}

function PrintIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    >
      <path d="M7 9V3h10v6M7 18H4v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7h-3" />
      <rect x="7" y="14" width="10" height="7" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </svg>
  );
}
