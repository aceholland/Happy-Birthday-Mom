import { html } from '../lib/html.js';
import { CONFIG } from '../config.js';
import { Foot, Photo, Top } from './PageChrome.js';

export function BackCover({ toCover, pageNumber = 10 }) {
  return html`
    <article className="paper" aria-label="Back cover">
      <${Top} />
      <h2 className="sec" style=${{ textAlign: 'center' }}>Until Next Year</h2>
      <${Photo} p=${CONFIG.back.photo} ratio="4/3" />
      <p className="back-wish">${CONFIG.back.wish}</p>
      <p className="sign" style=${{ textAlign: 'center' }}>With love, ${CONFIG.sender}</p>
      <div className="ctrls" style=${{ marginTop: 12 }}>
        <button className="btn" onClick=${toCover}>Back to the cover</button>
      </div>
      <${Foot} n=${pageNumber} />
    </article>
  `;
}

