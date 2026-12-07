import { Fragment, html, useState } from '../lib/html.js';
import { CONFIG } from '../config.js';
import { Foot, Photo, Top } from './PageChrome.js';

export function Files() {
  const [shown, setShown] = useState({});

  return html`
    <article className="paper" aria-label="The files">
      <${Top} />
      <h2 className="sec">The <span className="script">${CONFIG.name}</span> Files</h2>
      <h3>Fun Facts</h3>
      <ul className="facts">
        ${CONFIG.facts.map((fact, i) => html`<li key=${i}>${fact}</li>`)}
      </ul>
      <h3>Favorite Things</h3>
      <dl className="fav">
        ${CONFIG.favorites.map(
          ([k, v]) => html`
            <${Fragment} key=${k}>
              <dt>${k}</dt>
              <dd>${v}</dd>
            <//>
          `
        )}
      </dl>
      <h3>Guess the Year</h3>
      <div className="mem">
        ${CONFIG.memories.map(
          (m, i) => html`
            <div key=${i}>
              <${Photo} p=${m} ratio="1/1" tilt=${i % 2 ? 1 : -1} />
              <button
                className="rev"
                aria-pressed=${!!shown[i]}
                onClick=${() => setShown((s) => ({ ...s, [i]: !s[i] }))}
              >
                ${shown[i] ? m.year : 'Tap to guess'}
              </button>
            </div>
          `
        )}
      </div>
      <${Foot} n=${3} />
    </article>
  `;
}

