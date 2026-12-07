import { html, useCallback, useEffect, useRef, useState } from './lib/html.js';
import { useMediaQuery } from './hooks/useMediaQuery.js';
import { BookFlip } from './components/BookFlip.js';
import { Cover } from './components/Cover.js';
import { Letter } from './components/Letter.js';
import { Files } from './components/Files.js';
import { BackCover } from './components/BackCover.js';
import { SearchHome } from './components/SearchHome.js';
import { SearchResults } from './components/SearchResults.js';
import { BackToSearch } from './components/NavDock.js';
import { MusicRoom } from './components/MusicRoom.js';
import { PhotoBooth } from './components/PhotoBooth.js';
import { AskAI } from './components/AskAI.js';
import { CricketGame } from './components/CricketGame.js';
import { Wisdom } from './components/Wisdom.js';
import { Vouchers } from './components/Vouchers.js';
import { Reasons, HomeNotes, BirthdayWishes, LittleThings } from './components/MummaPages.js';

const NORMAL_FLIP_MS = 820;
const FAST_FLIP_MS = 460;
const PAGE_COUNT = 10;

const VALID_ROUTES = new Set([
  'search',
  'results',
  'magazine',
  'music',
  'photobooth',
  'ask-ai',
  'cricket'
]);

function parseRouteFromHash() {
  const hash = (window.location.hash || '').replace(/^#\/?/, '').trim();
  return VALID_ROUTES.has(hash) ? hash : 'search';
}

function MagazineExperience({ onNavigate, cakeN, onCakeN }) {
  const desk = useMediaQuery('(min-width: 900px)');
  const [page, setPage] = useState(0);
  const [flip, setFlip] = useState(null);
  const [flipDurationMs, setFlipDurationMs] = useState(NORMAL_FLIP_MS);

  const mainRef = useRef(null);
  const firstRenderRef = useRef(true);
  const timerRef = useRef(null);
  const queueRef = useRef([]);

  const groups = desk
    ? [[0], [1, 2], [3, 4], [5, 6], [7, 8], [PAGE_COUNT - 1]]
    : Array.from({ length: PAGE_COUNT }, (_, i) => [i]);
  const cur = flip ? flip.to : page;
  const groupIndex = Math.max(0, groups.findIndex((g) => g.includes(cur)));

  const shiftPercent = desk ? (cur === 0 ? -25 : cur === PAGE_COUNT - 1 ? 25 : 0) : 0;

  useEffect(() => () => clearTimeout(timerRef.current), []);

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    window.scrollTo(0, 0);
    if (mainRef.current) {
      mainRef.current.focus({ preventScroll: true });
    }
  }, [page]);

  const runFlipStep = useCallback((fromPage, toPage, durationMs) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      queueRef.current = [];
      setPage(toPage);
      setFlip(null);
      return;
    }

    setFlipDurationMs(durationMs);
    setFlip({ from: fromPage, to: toPage });

    timerRef.current = setTimeout(() => {
      setPage(toPage);
      setFlip(null);

      if (queueRef.current.length > 0) {
        const nextTarget = queueRef.current.shift();
        const nextDuration = queueRef.current.length > 0 ? FAST_FLIP_MS : NORMAL_FLIP_MS;
        requestAnimationFrame(() => runFlipStep(toPage, nextTarget, nextDuration));
      }
    }, durationMs + 30);
  }, []);

  const goto = useCallback(
    (targetPage) => {
      if (flip || targetPage === page) return;

      const fromGi = Math.max(0, groups.findIndex((g) => g.includes(page)));
      const toGi = Math.max(0, groups.findIndex((g) => g.includes(targetPage)));

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setPage(targetPage);
        return;
      }

      const dir = toGi > fromGi ? 1 : -1;
      const steps = [];
      for (let i = fromGi + dir; dir > 0 ? i <= toGi : i >= toGi; i += dir) {
        steps.push(groups[i][0]);
      }

      if (steps.length === 0) return;
      const firstTarget = steps.shift();
      queueRef.current = steps;
      const durationMs = steps.length > 0 ? FAST_FLIP_MS : NORMAL_FLIP_MS;
      runFlipStep(page, firstTarget, durationMs);
    },
    [flip, groups, page, runFlipStep]
  );

  const step = useCallback(
    (delta) => {
      const targetGroup = groups[groupIndex + delta];
      if (targetGroup) {
        goto(targetGroup[0]);
      }
    },
    [goto, groupIndex, groups]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || flip) return;
      if (e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (e.key === 'ArrowRight' && groupIndex < groups.length - 1) step(1);
      if (e.key === 'ArrowLeft' && groupIndex > 0) step(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flip, groupIndex, groups.length, step]);

  const renderPage = useCallback(
    (i, frozen) => {
      if (i == null) return null;
      if (i === 0) {
        return html`
          <${Cover}
            onOpen=${() => goto(1)}
            n0=${cakeN}
            onN=${onCakeN}
            frozen=${frozen}
          />
        `;
      }
      if (i === 1) return html`<${Letter} />`;
      if (i === 2) return html`<${Files} />`;
      if (i === 3) return html`<${Wisdom} />`;
      if (i === 4) return html`<${Reasons} />`;
      if (i === 5) return html`<${HomeNotes} />`;
      if (i === 6) return html`<${Vouchers} />`;
      if (i === 7) return html`<${BirthdayWishes} />`;
      if (i === 8) return html`<${LittleThings} onNavigate=${onNavigate} />`;
      return html`<${BackCover} toCover=${() => goto(0)} pageNumber=${PAGE_COUNT} />`;
    },
    [cakeN, goto, onCakeN, onNavigate]
  );

  const activeGroup = groups[groupIndex];
  const canPrev = groupIndex > 0;
  const canNext = groupIndex < groups.length - 1;

  return html`
    <div className="route-view">
      <${BackToSearch} onNavigate=${onNavigate} />

      <main ref=${mainRef} tabIndex="-1" aria-label="The Birthday Times">
        <${BookFlip}
          desk=${desk}
          page=${page}
          flip=${flip}
          flipDurationMs=${flipDurationMs}
          shiftPercent=${shiftPercent}
          canPrev=${canPrev}
          canNext=${canNext}
          showCorners=${groupIndex > 0}
          onStep=${step}
          renderPage=${renderPage}
          pageCount=${PAGE_COUNT}
        />

        ${groupIndex > 0 &&
        html`
          <nav className="nav" aria-label="Issue navigation">
            <button className="btn" disabled=${!!flip || !canPrev} onClick=${() => step(-1)}>
              ← Previous
            </button>
            <button className="btn" disabled=${!!flip} onClick=${() => goto(0)}>
              Back to cover
            </button>
            <span className="pg" aria-live="polite">
              ${activeGroup.length === 2
                ? `Pages ${activeGroup[0] + 1}–${activeGroup[1] + 1}`
                : `Page ${activeGroup[0] + 1}`}
              ${' '}of ${PAGE_COUNT}
            </span>
            <button className="btn pri" disabled=${!!flip || !canNext} onClick=${() => step(1)}>
              Next →
            </button>
          </nav>
        `}
      </main>
    </div>
  `;
}

export function App() {
  const [route, setRoute] = useState(parseRouteFromHash);
  const [cakeN, setCakeN] = useState(0);
  const [pendingAiPrompt, setPendingAiPrompt] = useState('');

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRouteFromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextRoute) => {
    const target = VALID_ROUTES.has(nextRoute) ? nextRoute : 'search';
    const nextHash = target === 'search' ? '#/' : `#/${target}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(target);
    }
    window.scrollTo(0, 0);
  }, []);

  const handleAskFromSearch = useCallback(
    (questionText) => {
      if (questionText) {
        setPendingAiPrompt(questionText);
      }
      navigate('ask-ai');
    },
    [navigate]
  );

  if (route === 'search') {
    return html`<${SearchHome} onSearchSuccess=${() => navigate('results')} />`;
  }

  if (route === 'results') {
    return html`
      <${SearchResults}
        onNavigate=${navigate}
        onAskQuestion=${handleAskFromSearch}
      />
    `;
  }

  if (route === 'music') {
    return html`<${MusicRoom} onNavigate=${navigate} />`;
  }

  if (route === 'photobooth') {
    return html`<${PhotoBooth} onNavigate=${navigate} />`;
  }

  if (route === 'ask-ai') {
    return html`
      <${AskAI}
        onNavigate=${navigate}
        initialPrompt=${pendingAiPrompt}
        onClearInitialPrompt=${() => setPendingAiPrompt('')}
      />
    `;
  }

  if (route === 'cricket') {
    return html`<${CricketGame} onNavigate=${navigate} />`;
  }

  return html`
    <${MagazineExperience}
      onNavigate=${navigate}
      cakeN=${cakeN}
      onCakeN=${setCakeN}
    />
  `;
}
