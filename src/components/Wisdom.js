import { html } from '../lib/html.js';
import { CONFIG } from '../config.js';
import { Foot, Top } from './PageChrome.js';

export function Wisdom() {
  return html`
    <article className="paper" aria-label="Things Mumma Taught Me">
      <${Top} />
      <h2 className="sec">Things <span className="script">${CONFIG.name}</span> Taught Me</h2>
      <ol className="lessons-list">
        ${CONFIG.lessons.map(
          (item, idx) => html`
            <li key=${idx} className="lesson-item">
              <h4>${item.title}</h4>
              <p>${item.note}</p>
            </li>
          `
        )}
      </ol>
      <blockquote className="mumma-quote">
        “A mother’s love is the quiet rhythm behind every good day.”
      </blockquote>
      <${Foot} n=${4} />
    </article>
  `;
}

