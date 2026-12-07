import { html } from '../lib/html.js';
import { CONFIG } from '../config.js';
import { Foot, Photo, Top } from './PageChrome.js';

export function Letter() {
  return html`
    <article className="paper" aria-label="A letter">
      <${Top} />
      <h2 className="sec">A Letter to <span className="script">${CONFIG.name}</span></h2>
      <div className="cols">
        <div className="portrait">
          <${Photo} p=${CONFIG.portrait} tilt=${1.5} />
        </div>
        ${CONFIG.letter.map((text, i) => html`<p key=${i}>${text}</p>`)}
        <p className="sign">With love, ${CONFIG.sender}</p>
      </div>
      ${CONFIG.showSampleNotes &&
      html`<p className="note">Sample letter. Edit it in src/config.js.</p>`}
      <${Foot} n=${2} />
    </article>
  `;
}

