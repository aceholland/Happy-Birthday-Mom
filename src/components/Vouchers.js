import { html, useState } from '../lib/html.js';
import { CONFIG } from '../config.js';
import { Foot, Top } from './PageChrome.js';

export function Vouchers() {
  const [claimed, setClaimed] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('mumma_vouchers') || '{}') || {}; }
    catch (_) { return {}; }
  });

  function toggleClaim(id) {
    setClaimed((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try { sessionStorage.setItem('mumma_vouchers', JSON.stringify(next)); } catch (_) {}
      return next;
    });
  }

  return html`
    <article className="paper" aria-label="Birthday Vouchers">
      <${Top} />
      <h2 className="sec">Birthday Coupons for <span className="script">${CONFIG.name}</span></h2>
      <p className="voucher-intro">A few promises from your kid. Tap a ticket to claim it, Mumma — these never expire.</p>
      <div className="vouchers-grid">
        ${CONFIG.vouchers.map(
          (v) => html`
            <button
              key=${v.id}
              type="button"
              className=${'voucher-ticket' + (claimed[v.id] ? ' is-claimed' : '')}
              onClick=${() => toggleClaim(v.id)}
              aria-pressed=${!!claimed[v.id]}
            >
              <div className="voucher-head">
                <span className="voucher-admit">ADMIT MUMMA</span>
                <span className="voucher-status">${claimed[v.id] ? 'REDEEMED' : 'TAP TO CLAIM'}</span>
              </div>
              <h4>${v.title}</h4>
              <p>${v.detail}</p>
            </button>
          `
        )}
      </div>
      <${Foot} n=${7} />
    </article>
  `;
}

