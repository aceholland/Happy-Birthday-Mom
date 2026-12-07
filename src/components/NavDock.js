import { html } from '../lib/html.js';
import { IconArrowLeft } from './Icons.js';

export function BackToSearch({ onNavigate }) {
  return html`
    <div className="minimal-back-wrap">
      <button
        type="button"
        className="minimal-back-btn"
        onClick=${() => onNavigate('results')}
      >
        <${IconArrowLeft} size=${15} />
        <span>Back to search</span>
      </button>
    </div>
  `;
}
