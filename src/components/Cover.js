import { html, useCallback, useEffect, useMemo, useRef, useState } from '../lib/html.js';
import { CONFIG } from '../config.js';
import { Top } from './PageChrome.js';
import { Cake } from './Cake.js';
import { useMicrophone } from '../hooks/useMicrophone.js';

const CONFETTI_PINKS = ['#f4a6b9', '#f9c9d5', '#e7798f', '#fff', '#d65c7c', '#fbd9a8'];

export function Cover({ onOpen, n0 = 0, onN, frozen = false }) {
  const totalCandles = CONFIG.candles;
  const [n, setNState] = useState(n0);
  const [bend, setBend] = useState(0);
  const [burst, setBurst] = useState(0);
  const [status, setStatus] = useState(
    n0 >= totalCandles
      ? 'All the candles are out. Your wish is on its way.'
      : 'Make a wish, then choose how to blow.'
  );

  const nRef = useRef(n0);
  const tapRef = useRef(null);
  const wasDoneRef = useRef(n0 >= totalCandles);
  const done = n >= totalCandles;

  useEffect(() => {
    nRef.current = n0;
    setNState(n0);
  }, [n0]);

  const setN = useCallback(
    (nextValue) => {
      nRef.current = nextValue;
      setNState(nextValue);
      if (onN) onN(nextValue);
    },
    [onN]
  );

  const stopTap = useCallback(() => {
    if (tapRef.current) {
      clearInterval(tapRef.current);
      tapRef.current = null;
    }
  }, []);

  const { micState, meterRef, toggleMic, stopMic } = useMicrophone({
    totalCandles,
    extinguishedRef: nRef,
    onExtinguish: setN,
    onBendChange: setBend,
    onStatusChange: setStatus,
    disabled: done || frozen
  });

  useEffect(() => () => stopTap(), [stopTap]);

  useEffect(() => {
    if (n < totalCandles) {
      wasDoneRef.current = false;
      return;
    }
    if (wasDoneRef.current || frozen) return;
    wasDoneRef.current = true;
    stopMic('off');
    stopTap();
    setBend(0);
    setBurst((b) => b + 1);
    setStatus('All the candles are out. Your wish is on its way.');
  }, [frozen, n, stopMic, stopTap, totalCandles]);

  function tapBlow() {
    if (done || frozen || tapRef.current) return;
    setBend(1);
    setStatus('Blowing…');
    tapRef.current = setInterval(() => {
      if (nRef.current >= totalCandles) {
        stopTap();
        return;
      }
      setN(nRef.current + 1);
    }, 480);
  }

  function relight() {
    if (frozen) return;
    stopMic('off');
    stopTap();
    setN(0);
    setBend(0);
    setBurst(0);
    setStatus('Candles relit. Make another wish!');
  }

  const pieces = useMemo(
    () =>
      burst
        ? Array.from({ length: 44 }, (_, i) => ({
            x: (Math.random() - 0.5) * 420,
            u: -(70 + Math.random() * 170),
            f: 140 + Math.random() * 120,
            r: (Math.random() - 0.5) * 900,
            d: Math.random() * 0.25,
            c: CONFETTI_PINKS[i % CONFETTI_PINKS.length]
          }))
        : [],
    [burst]
  );

  const micActive =
    micState === 'requesting' || micState === 'calibrating' || micState === 'listening';

  const micLabel =
    micState === 'listening'
      ? 'Stop microphone'
      : micState === 'calibrating'
      ? 'Calibrating…'
      : micState === 'requesting'
      ? 'Starting mic…'
      : 'Enable microphone';

  return html`
    <section className="paper cover" aria-label="Front cover">
      <${Top} right=${CONFIG.edition} />
      <h1 className="mast">The Birthday Times</h1>
      <div className="rule2"></div>
      <p className="hl">Today, We Celebrate <span className="script">${CONFIG.name}</span>.</p>

      <div className="stage">
        <${Cake} n=${n} bend=${bend} />
        ${burst > 0 &&
        html`
          <div className="conf" key=${burst} aria-hidden="true">
            ${pieces.map(
              (p, i) => html`
                <i
                  key=${i}
                  style=${{
                    '--x': p.x + 'px',
                    '--u': p.u + 'px',
                    '--f': p.f + 'px',
                    '--r': p.r + 'deg',
                    '--d': p.d + 's',
                    '--c': p.c
                  }}
                />
              `
            )}
          </div>
        `}
      </div>

      ${done
        ? html`
            <div className="reveal">
              <h2>Happy Birthday, <span className="script">${CONFIG.name}</span>!</h2>
              <button className="lnk" onClick=${onOpen}>Open the issue →</button>
            </div>
          `
        : html`<p className="cap">Make a wish, then blow out the candles.</p>`}

      <p className="status" role="status" aria-live="polite">${status}</p>

      ${(micState === 'listening' || micState === 'calibrating') &&
      html`
        <div className="meter-wrap" aria-hidden="true">
          <div className="meter">
            <i ref=${meterRef}></i>
          </div>
          <div className="meter-hint">
            <span>Quiet</span>
            <span>Blow past line</span>
          </div>
        </div>
      `}

      <div className="ctrls">
        <button
          className=${'btn' + (micActive ? ' pri' : '')}
          onClick=${toggleMic}
          disabled=${done || frozen}
          aria-pressed=${micActive}
        >
          ${micLabel}
        </button>

        ${micState === 'unavailable' &&
        html`
          <a
            className="btn"
            style=${{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}
            href=${window.location.href}
            target="_blank"
            rel="noopener"
          >
            Open in a new tab
          </a>
        `}

        <button className="btn pri" onClick=${tapBlow} disabled=${done || frozen}>
          Tap to blow out candles
        </button>

        ${(n > 0 || done) &&
        html`<button className="btn" onClick=${relight} disabled=${frozen}>Relight candles</button>`}

        <button className="btn" onClick=${onOpen} disabled=${frozen}>Read the issue</button>
      </div>
    </section>
  `;
}

