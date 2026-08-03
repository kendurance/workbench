import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import type { ComponentType, LazyExoticComponent } from 'react';
import type { ChallengeMeta } from './types';

/**
 * Every directory under src/challenges/ that exports a meta.ts and an index.tsx
 * registers itself. Adding a component is creating a folder — there is no list
 * to update, so the gallery can't drift out of sync with what's on disk.
 */
const metaModules = import.meta.glob<{ default: ChallengeMeta }>('./challenges/*/meta.ts', {
  eager: true,
});
const componentModules = import.meta.glob<{ default: ComponentType }>('./challenges/*/index.tsx');

interface Challenge {
  slug: string;
  meta: ChallengeMeta;
  Component: LazyExoticComponent<ComponentType>;
}

const challenges: Challenge[] = Object.entries(metaModules)
  .map(([path, module]) => {
    const slug = path.split('/')[2] ?? '';
    const loader = componentModules[`./challenges/${slug}/index.tsx`];
    if (!loader) {
      console.warn(`challenges/${slug} has a meta.ts but no index.tsx — skipping`);
      return null;
    }
    return { slug, meta: module.default, Component: lazy(loader) };
  })
  .filter((entry): entry is Challenge => entry !== null)
  .sort((a, b) => a.meta.title.localeCompare(b.meta.title));

const allTags = [...new Set(challenges.flatMap((entry) => entry.meta.tags))].sort();

function useHashRoute(fallback: string) {
  const [slug, setSlug] = useState(() => window.location.hash.slice(2) || fallback);

  useEffect(() => {
    const onChange = () => setSlug(window.location.hash.slice(2) || fallback);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, [fallback]);

  return slug;
}

export default function App() {
  const firstSlug = challenges[0]?.slug ?? '';
  const activeSlug = useHashRoute(firstSlug);
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const visible = useMemo(
    () => (activeTag ? challenges.filter((c) => c.meta.tags.includes(activeTag)) : challenges),
    [activeTag],
  );

  const active = challenges.find((entry) => entry.slug === activeSlug) ?? challenges[0];

  if (!active) {
    return (
      <div className="empty">
        <h1>Nothing on the bench yet</h1>
        <p>
          Add a folder under <code>src/challenges/</code> with a <code>meta.ts</code> and an{' '}
          <code>index.tsx</code>. It will appear here on save.
        </p>
      </div>
    );
  }

  return (
    <div className="shell">
      <header className="masthead">
        <a className="masthead__mark" href="#/">
          workbench
        </a>
        <span className="masthead__count">
          {challenges.length} component{challenges.length === 1 ? '' : 's'}
        </span>
        <a
          className="masthead__link"
          href="https://github.com/kendurance/workbench"
          rel="noreferrer"
        >
          source
        </a>
      </header>

      <div className="body">
        <nav className="rail" aria-label="Components">
          <div className="rail__filters" role="group" aria-label="Filter by technique">
            <button
              type="button"
              className="chip"
              aria-pressed={activeTag === null}
              onClick={() => setActiveTag(null)}
            >
              all
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                className="chip"
                aria-pressed={activeTag === tag}
                onClick={() => setActiveTag(activeTag === tag ? null : tag)}
              >
                {tag}
              </button>
            ))}
          </div>

          <ul className="rail__list">
            {visible.map((entry) => (
              <li key={entry.slug}>
                <a
                  href={`#/${entry.slug}`}
                  className="rail__item"
                  aria-current={entry.slug === active.slug ? 'page' : undefined}
                >
                  <span className="rail__title">{entry.meta.title}</span>
                  <span className="rail__slug">{entry.slug}</span>
                </a>
              </li>
            ))}
            {visible.length === 0 && (
              <li className="rail__none">Nothing tagged {activeTag}.</li>
            )}
          </ul>
        </nav>

        <main className="stage" key={active.slug}>
          <div className="stage__head">
            <h1 className="stage__title">{active.meta.title}</h1>
            <p className="stage__summary">{active.meta.summary}</p>
            <ul className="stage__tags">
              {active.meta.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </div>

          <section className="bench" aria-label={`${active.meta.title} demo`}>
            <div className="bench__ruler" aria-hidden="true" />
            <div className="bench__surface">
              <Suspense fallback={<p className="bench__loading">Loading component…</p>}>
                <active.Component />
              </Suspense>
            </div>
            <p className="bench__path">
              src/challenges/{active.slug}/index.tsx
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}
