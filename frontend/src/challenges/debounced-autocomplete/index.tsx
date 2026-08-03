import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { search } from './search';
import './styles.css';

/**
 * Accessible autocomplete.
 *
 * Three things this is really about:
 *
 * 1. Debounce — the request fires 250ms after typing stops, not per keystroke.
 * 2. Stale responses — every request carries an AbortSignal, and a slow reply
 *    that arrives after a newer one has already resolved is discarded. Without
 *    this the list flickers back to older results on a slow connection, which
 *    is the bug people usually ship.
 * 3. Keyboard and screen reader support — this is a real combobox, not a text
 *    input with a div under it.
 */
export default function DebouncedAutocomplete() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const listboxId = useId();
  const optionId = (index: number) => `${listboxId}-option-${index}`;
  const latestRequest = useRef(0);

  useEffect(() => {
    const term = query.trim();

    if (term === '') {
      setResults([]);
      setStatus('idle');
      return;
    }

    const controller = new AbortController();
    const requestId = ++latestRequest.current;
    setStatus('loading');

    const timer = window.setTimeout(() => {
      search(term, controller.signal)
        .then((matches) => {
          // Ignore anything that is no longer the newest request in flight.
          if (requestId !== latestRequest.current) return;
          setResults(matches);
          setStatus('ready');
          setActiveIndex(-1);
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          if (requestId !== latestRequest.current) return;
          console.error(error);
          setStatus('error');
        });
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const choose = (value: string) => {
    setQuery(value);
    setOpen(false);
    setActiveIndex(-1);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === 'Enter' && activeIndex >= 0) {
      const choice = results[activeIndex];
      if (choice) {
        event.preventDefault();
        choose(choice);
      }
      return;
    }

    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    if (results.length === 0) return;

    event.preventDefault();
    setOpen(true);
    setActiveIndex((current) => {
      const step = event.key === 'ArrowDown' ? 1 : -1;
      return (current + step + results.length) % results.length;
    });
  };

  const showList = open && status === 'ready' && results.length > 0;

  return (
    <div className="ac">
      <label className="ac__label" htmlFor={`${listboxId}-input`}>
        Search national parks
      </label>

      <div
        className="ac__combobox"
        role="combobox"
        aria-expanded={showList}
        aria-owns={listboxId}
        aria-haspopup="listbox"
      >
        <input
          id={`${listboxId}-input`}
          className="ac__input"
          type="text"
          value={query}
          autoComplete="off"
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
          placeholder="Start typing…"
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        />
        {status === 'loading' && <span className="ac__spinner" aria-hidden="true" />}
      </div>

      {showList && (
        <ul className="ac__list" id={listboxId} role="listbox">
          {results.map((result, index) => (
            <li
              key={result}
              id={optionId(index)}
              role="option"
              aria-selected={index === activeIndex}
              className="ac__option"
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => choose(result)}
            >
              {result}
            </li>
          ))}
        </ul>
      )}

      {status === 'ready' && results.length === 0 && (
        <p className="ac__note">No parks match {query.trim()}. Try a shorter search.</p>
      )}

      {status === 'error' && (
        <p className="ac__note ac__note--error">
          Search is unavailable. Check your connection and try again.
        </p>
      )}

      {/* Result count announced politely so screen readers aren't interrupted mid-type. */}
      <p className="ac__live" role="status" aria-live="polite">
        {status === 'ready' ? `${results.length} result${results.length === 1 ? '' : 's'}` : ''}
      </p>
    </div>
  );
}
