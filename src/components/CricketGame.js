import { html, useEffect, useRef, useState } from '../lib/html.js';
import { playCricketSound } from '../lib/audioSynth.js';
import { shotForTiming } from '../lib/cricketRules.js';
import { BackToSearch } from './NavDock.js';
import { IconCricketBat } from './Icons.js';

function readBest() {
  try { return Math.max(0, Number(localStorage.getItem('mumma_cricket_best')) || 0); }
  catch (_) { return 0; }
}

function Cricket({ x, y, batting = false, swing = false, running = false }) {
  return html`<g transform=${`translate(${x} ${y})`} stroke="#3d5040" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="0" cy="35" rx="28" ry="6" fill="#536440" opacity="0.15" stroke="none" />
    <path d=${running ? 'M-9 20l-24 7 12 8M8 20l22-1 8 15' : 'M-9 20l-15 11h-12M8 20l12 13h14'} fill="none" />
    <ellipse cx="0" cy="7" rx="16" ry="23" fill="#829f64" />
    <path d="M-14 7h28v14h-28" fill="#fbf3d9" stroke="none" />
    <ellipse cx="-3" cy="-21" rx="22" ry="19" fill="#a9c782" />
    <path d="M-13-38l-9-15M0-39l4-17" fill="none" />
    <circle cx="-23" cy="-55" r="3" fill="#bc7377" stroke="none" /><circle cx="5" cy="-57" r="3" fill="#bc7377" stroke="none" />
    <circle cx="-12" cy="-24" r="3" fill="#334b34" stroke="none" /><circle cx="4" cy="-24" r="3" fill="#334b34" stroke="none" />
    <path d="M-10-13q8 7 15-1" fill="none" strokeWidth="2" />
    <path d="M-25-34q20-19 45 0" fill="#fff7e6" stroke="#9c6f58" />
    <path d="M-9-44h14v11" fill="#b97075" stroke="none" />
    ${batting && html`<g transform=${swing ? 'rotate(-100 16 8)' : 'rotate(18 16 8)'}><path d="M13 0l21 12" fill="none" /><path d="M31 12l6 45" stroke="#8b5a39" strokeWidth="6" /><rect x="27" y="26" width="19" height="42" rx="5" fill="#dfb479" stroke="#8b5a39" /></g>`}
  </g>`;
}

function Snail({ x, y, color = '#c78b85', flip = false }) {
  return html`<g transform=${`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} stroke="#6a6350" strokeWidth="2.5" strokeLinecap="round">
    <ellipse cy="24" rx="32" ry="5" fill="#536440" opacity="0.12" stroke="none" />
    <path d="M-29 20q4-15 29-13l18-10q8 1 8 13 11 8-4 12z" fill="#b8bd8a" />
    <circle cx="-9" cy="1" r="23" fill=${color} />
    <path d="M-16-9q20-13 23 6 1 17-16 13-11-4-4-13 7-7 11 2" fill="none" stroke="#f4dfb5" />
    <path d="M18-2l-1-13M25 0l6-12" fill="none" />
    <circle cx="17" cy="-16" r="3" fill="#3e4a37" stroke="none" /><circle cx="31" cy="-13" r="3" fill="#3e4a37" stroke="none" />
  </g>`;
}

export function CricketGame({ onNavigate }) {
  const [view, setView] = useState({ phase: 'ready', progress: 0, runs: 0, balls: 0, result: '', shot: 0, swing: false });
  const [best, setBest] = useState(readBest);
  const [paused, setPaused] = useState(false);
  const [sound, setSound] = useState(true);
  const stateRef = useRef({ phase: 'ready', elapsed: 0, duration: 2200, progress: 0, runs: 0, balls: 0, result: '', shot: 0, swing: false });
  const pausedRef = useRef(false);
  const soundRef = useRef(sound);
  soundRef.current = sound;
  const bestRef = useRef(best);
  const actionRef = useRef(null);

  function publish() { setView({ ...stateRef.current }); }

  function nextBall() {
    Object.assign(stateRef.current, { phase: 'bowling', elapsed: 0, progress: 0, swing: false, shot: 0, result: 'Watch the ball…' });
    stateRef.current.duration = Math.max(1450, 2200 - stateRef.current.balls * 24) + Math.random() * 280;
  }

  function finishInnings() {
    const state = stateRef.current;
    state.phase = 'out';
    state.result = state.swing ? 'A little too soon, Mumma!' : 'Bowled! One more innings?';
    state.balls++;
    if (soundRef.current) playCricketSound('wicket');
    if (state.runs > bestRef.current) {
      bestRef.current = state.runs;
      setBest(state.runs);
      try { localStorage.setItem('mumma_cricket_best', String(state.runs)); } catch (_) {}
    }
  }

  function action() {
    const state = stateRef.current;
    if (state.phase === 'ready' || state.phase === 'out') {
      Object.assign(state, { runs: 0, balls: 0 });
      pausedRef.current = false;
      setPaused(false);
      nextBall();
      publish();
      return;
    }
    if (pausedRef.current || state.phase !== 'bowling' || state.swing) return;
    state.swing = true;
    const runs = shotForTiming(state.progress);
    if (runs > 0) {
      state.phase = 'flight';
      state.elapsed = 0;
      state.progress = 0;
      state.shot = runs;
      state.runs += runs;
      state.balls++;
      state.result = runs === 6 ? 'SIX! That’s our Mumma!' : runs === 4 ? 'FOUR! Beautifully timed.' : `${runs} ${runs === 1 ? 'run' : 'runs'}! Nicely played, Mumma.`;
      if (soundRef.current) playCricketSound(runs === 6 ? 'six' : runs === 4 ? 'four' : 'hit');
    } else state.result = 'An early swing…';
    publish();
  }
  actionRef.current = action;

  function togglePause() {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  }

  useEffect(() => {
    let raf;
    let lastTime = null;
    const tick = (time) => {
      const delta = lastTime === null ? 0 : Math.min(time - lastTime, 50);
      lastTime = time;
      const state = stateRef.current;
      if (!pausedRef.current && !document.hidden) {
        if (state.phase === 'bowling') {
          state.elapsed += delta;
          state.progress = state.elapsed / state.duration;
          if (state.progress >= 1.27) finishInnings();
          publish();
        } else if (state.phase === 'flight') {
          state.elapsed += delta;
          state.progress = Math.min(1, state.elapsed / 1250);
          if (state.elapsed >= 1900) nextBall();
          publish();
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onKeyDown = (event) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target.closest('button, input, select, textarea, a')) return;
      if (event.code === 'Space' || event.code === 'Enter') { event.preventDefault(); actionRef.current(); }
    };
    const onVisibility = () => {
      if (document.hidden && ['bowling', 'flight'].includes(stateRef.current.phase)) {
        pausedRef.current = true;
        setPaused(true);
      }
      lastTime = null;
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const { phase, progress, runs, balls, result, shot, swing } = view;
  const active = phase === 'bowling' || phase === 'flight';
  const ballX = phase === 'flight' ? 205 + progress * 620 : 708 - progress * 503;
  const ballY = phase === 'flight'
    ? 318 - Math.sin(progress * Math.PI) * (shot >= 4 ? 260 : 105) - (shot === 6 ? progress * 110 : 0)
    : 292 - Math.abs(Math.sin(progress * Math.PI * 1.2)) * 52 + progress * 26;
  const runOffset = phase === 'flight' ? Math.sin(progress * Math.PI * 2) * 130 : 0;

  return html`<div className="min-room min-room--garden-cricket">
    <${BackToSearch} onNavigate=${onNavigate} />
    <header className="min-header keepsake-heading"><span className="eyebrow">A LITTLE BIRTHDAY TEST MATCH</span><h1>Mumma’s <em>cricket club.</em></h1><p>Tiny crickets. Very competitive snails. One birthday champion.</p></header>
    <section className="garden-game" aria-label="Mumma’s cricket game">
      <div className="garden-scoreboard">
        <div><span>MUMMA’S XI</span><strong>${String(runs).padStart(2, '0')}<small> runs</small></strong></div>
        <div className="garden-club-mark" aria-hidden="true">M<span>CRICKET CLUB</span></div>
        <div className="garden-best"><span>PERSONAL BEST</span><strong>${Math.max(best, runs)}<small> / ${balls} balls</small></strong></div>
      </div>
      <div className="garden-field">
        <svg viewBox="0 0 900 460" role="img" aria-label="A little cricket bats against a snail team on a garden pitch">
          <defs><linearGradient id="gardenSky" x2="0" y2="1"><stop stopColor="#f5e8d1" /><stop offset="1" stopColor="#f9f1df" /></linearGradient><linearGradient id="gardenGrass" x2="0" y2="1"><stop stopColor="#b6c29a" /><stop offset="1" stopColor="#83996e" /></linearGradient></defs>
          <path d="M0 0h900v460H0z" fill="url(#gardenSky)" />
          <circle cx="722" cy="68" r="35" fill="#e7bd6d" opacity="0.65" />
          <path d="M54 88q20-26 45-6 15-31 40-6 30-10 36 12zM355 66q14-20 30-9 12-24 34-4 24-6 30 13z" fill="#fffaf0" />
          <path d="M0 160Q135 80 302 157t303-18 295 10v311H0z" fill="#ced3ab" />
          <path d="M0 205q145-55 300-14t304-13 296 7v275H0z" fill="url(#gardenGrass)" />
          <path d="M20 150q430 60 860-15" fill="none" stroke="#9e9274" strokeWidth="2" />
          ${Array.from({ length: 17 }, (_, i) => html`<path key=${i} d=${`M${40 + i * 50} ${153 + Math.sin(i / 17 * Math.PI) * 30}l12 24 13-22z`} fill=${['#c48782', '#e8d5ac', '#778f73'][i % 3]} />`)}
          <ellipse cx="450" cy="330" rx="405" ry="113" fill="none" stroke="#efe8cf" strokeWidth="3" strokeDasharray="7 9" />
          <path d="M160 295h570l28 68H137z" fill="#dbc89e" /><path d="M188 306v42m503-42v42" stroke="#fff4da" strokeWidth="3" />
          <g stroke="#9c6b45" strokeWidth="5" strokeLinecap="round" transform=${phase === 'out' ? 'rotate(-12 153 335)' : ''}><path d="M150 335v-43m10 43v-43m10 43v-43M148 291h24" /></g>
          <g stroke="#9c6b45" strokeWidth="4" strokeLinecap="round"><path d="M735 325v-38m9 38v-38m9 38v-38m-29-2h31" /></g>
          <${Snail} x=${715} y=${267} color="#b78e9c" />
          <${Snail} x=${phase === 'flight' ? 560 + progress * 95 : 560} y=${205} color="#d2b37f" />
          <${Snail} x=${phase === 'flight' ? 790 - progress * 100 : 790} y=${370} color="#b7897b" flip=${true} />
          <${Snail} x=${85} y=${255} color="#b6a0ae" />
          <${Snail} x=${410} y=${397} color="#c6aa76" />
          <${Cricket} x=${196 + runOffset} y=${292} batting=${true} swing=${swing && (phase === 'bowling' || progress < 0.3)} running=${phase === 'flight'} />
          <${Cricket} x=${650 - runOffset} y=${325} running=${phase === 'flight'} />
          ${active && html`<g><ellipse cx=${ballX} cy="343" rx="8" ry="3" fill="#49603d" opacity="0.2" /><circle cx=${ballX} cy=${ballY} r="8" fill="#a13246" stroke="#fff5df" strokeWidth="2" /><path d=${`M${ballX - 3} ${ballY - 5}l5 10`} stroke="#f6c9ba" strokeWidth="1" /></g>`}
          ${phase === 'flight' && shot >= 4 && html`<g className="garden-boundary"><text x="450" y="120" textAnchor="middle" fill="#863e4b" fontFamily="Georgia" fontWeight="bold" fontSize="72">${shot === 6 ? 'SIX!' : 'FOUR!'}</text><text x="450" y="149" textAnchor="middle" fill="#685344" fontFamily="Georgia" fontStyle="italic" fontSize="20">beautifully played, Mumma.</text></g>`}
          <g fill="#f5e8cf">${[35, 104, 282, 372, 507, 685, 847].map((x, i) => html`<g key=${x} transform=${`translate(${x} ${424 + i % 2 * 20})`}><circle r="4" /><circle cx="-5" cy="-4" r="3" /><circle cx="5" cy="-4" r="3" /><circle cy="-8" r="3" /><circle cy="-4" r="2" fill="#cfad5e" /></g>`)}</g>
        </svg>
        ${(phase === 'ready' || phase === 'out' || paused) && html`<div className="garden-overlay"><div>
          <span className="eyebrow">${paused ? 'TAKE YOUR TIME' : phase === 'out' ? 'A LOVELY LITTLE INNINGS' : 'BIRTHDAY GIRL BATS FIRST'}</span>
          <h2>${paused ? 'Chai break?' : phase === 'out' ? `${runs} runs. All yours.` : 'Your innings, Mumma.'}</h2>
          <p>${paused ? 'Your game is right where you left it.' : phase === 'out' ? 'There’s always time for one more.' : 'Watch the ball. Tap when it reaches your bat.'}</p>
          <button className="btn pri" onClick=${paused ? togglePause : action}>${paused ? 'Back to the pitch →' : phase === 'out' ? 'Play again ↗' : 'Let’s play ↗'}</button>
        </div></div>`}
      </div>
      <div className="garden-controls">
        <div><p className="garden-commentary" role="status">${result || 'A whole stadium cheering for you. (Mostly me.)'}</p><span>Click the bat or press Space. It’s all in the timing.</span></div>
        <button className="garden-bat-button" onClick=${action} disabled=${!active || paused || phase === 'flight' || swing} aria-label="Swing bat"><${IconCricketBat} size=${30} /><span>BAT</span></button>
      </div>
      <div className="garden-footer"><span>THE GARDEN GROUND · EST. 1982</span><div><button onClick=${() => setSound(!sound)} aria-pressed=${sound}>Sound ${sound ? 'on' : 'off'}</button>${active && html`<button onClick=${togglePause}>${paused ? 'Resume' : 'Pause'}</button>`}</div></div>
    </section>
    <p className="garden-dedication">For my favourite person to cheer for. ♡</p>
  </div>`;
}
