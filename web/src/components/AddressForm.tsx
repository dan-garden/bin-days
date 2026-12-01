import { Autocomplete, Button, CloseButton } from '@mantine/core';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { type AddressSuggestion, getAddressSuggestions } from '../api.js';

interface AddressFormProps {
  /** The address last looked up. The field follows it, e.g. when a suggestion is picked. */
  address: string;
  loading: boolean;
  /** Look an address up; with the id of a picked suggestion, it's placed exactly. */
  onSubmit: (address: string, addressId?: string) => void;
  /** Forget the address and clear the result. */
  onClear: () => void;
}

/** Suggestions start after this many characters, and wait for a pause in typing. */
const MIN_CHARACTERS = 4;
const PAUSE_MS = 250;

export function AddressForm({ address, loading, onSubmit, onClear }: AddressFormProps) {
  const [value, setValue] = useState(address);
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  // Suggestions already fetched in this visit, so retyping doesn't ask again. Kept in this
  // browser only: the provider's terms don't allow sharing one answer between people.
  const seen = useRef(new Map<string, AddressSuggestion[]>());
  // Only what's typed asks for suggestions: not the remembered address, nor a picked one.
  const typed = useRef(false);
  useEffect(() => setValue(address), [address]);

  useEffect(() => {
    const query = value.trim();
    if (!typed.current || query.length < MIN_CHARACTERS) {
      setSuggestions([]);
      return;
    }
    const known = seen.current.get(query.toLowerCase());
    if (known) {
      setSuggestions(known);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      getAddressSuggestions(query, controller.signal).then(
        (found) => {
          seen.current.set(query.toLowerCase(), found);
          setSuggestions(found);
        },
        // Without suggestions, the address can still be typed in full.
        () => {},
      );
    }, PAUSE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = value.trim();
    if (!text) return;
    typed.current = false;
    setSuggestions([]);
    onSubmit(text, suggestions.find((s) => s.label === text)?.id);
  };

  return (
    <form className="address-form" onSubmit={submit}>
      <PinIcon />
      <Autocomplete
        className="address-input"
        variant="unstyled"
        size="lg"
        // Not "address": browsers fill fields by name, and their saved addresses would cover ours.
        name="lookup"
        aria-label="Your address"
        placeholder="e.g. 12 Smith Street, Suburb NSW"
        autoComplete="off"
        data-1p-ignore
        data-lpignore="true"
        data-form-type="other"
        enterKeyHint="search"
        spellCheck={false}
        autoCorrect="off"
        required
        value={value}
        data={suggestions.map((s) => s.label)}
        // The suggestions are already matched to what's typed; don't filter them again.
        filter={({ options }) => options}
        comboboxProps={{ shadow: 'md', radius: 'md', offset: 12, width: 'target' }}
        maxDropdownHeight={320}
        classNames={{ option: 'address-option' }}
        onChange={(next) => {
          // Picking a suggestion changes the text too; that's not typing, so ask for nothing.
          typed.current = !suggestions.some((s) => s.label === next);
          setValue(next);
        }}
        onOptionSubmit={(label) => {
          typed.current = false;
          setValue(label);
          setSuggestions([]);
          onSubmit(label, suggestions.find((s) => s.label === label)?.id);
        }}
        rightSection={
          value && (
            <CloseButton
              aria-label="Clear address"
              onClick={() => {
                typed.current = false;
                setValue('');
                setSuggestions([]);
                onClear();
              }}
            />
          )
        }
      />
      <Button type="submit" size="md" radius="xl" loading={loading}>
        Find my bins
      </Button>
    </form>
  );
}

function PinIcon() {
  return (
    <svg className="address-pin" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}
