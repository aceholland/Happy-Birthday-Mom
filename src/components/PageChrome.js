import { html } from '../lib/html.js';
import { CONFIG } from '../config.js';

export function Top({ right }) {
  return html`
    <div className="top">
      <span>${CONFIG.date}</span>
      <span>${right || CONFIG.place}</span>
    </div>
  `;
}

export function Foot({ n }) {
  return html`
    <div className="foot">
      <span>The Birthday Times</span>
      <span>Page ${n}</span>
    </div>
  `;
}

export function Photo({ p, ratio = '4/5', tilt = 0 }) {
  return html`
    <figure className="photo" style=${{ transform: `rotate(${tilt}deg)` }}>
      <div className="ph" style=${{ aspectRatio: ratio }}>
        ${p.src
          ? html`<img src=${p.src} alt=${p.caption || p.label || ''} />`
          : html`
              <div className="ph-fill" role="img" aria-label=${p.label}>
                <svg
                  viewBox="0 0 24 24"
                  width="32"
                  height="32"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                >
                  <rect x="3" y="7" width="18" height="12" rx="2" />
                  <circle cx="12" cy="13" r="3.2" />
                  <path d="M8 7l1.5-2h5L16 7" />
                </svg>
                <span>${p.label}</span>
                ${CONFIG.showSampleNotes && html`<em>Sample photo</em>`}
              </div>
            `}
      </div>
      ${p.caption && html`<figcaption>${p.caption}</figcaption>`}
    </figure>
  `;
}

