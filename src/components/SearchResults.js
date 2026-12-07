import { html, useState } from '../lib/html.js';
import { CONFIG } from '../config.js';
import {
  IconClose,
  IconCricketBat,
  IconGoogleLens,
  IconGoogleMic,
  IconMicMono,
  IconPlus,
  IconSparkle,
  IconSpeaker
} from './Icons.js';

export function SearchResults({
  initialQuery = CONFIG.fullName,
  onNavigate,
  onAskQuestion
}) {
  const [topQuery, setTopQuery] = useState(initialQuery);
  const [askText, setAskText] = useState('');

  function handleTopSubmit(e) {
    e.preventDefault();
    const cleaned = topQuery.trim().toLowerCase();
    if (!cleaned) {
      onNavigate('search');
      return;
    }
    if (cleaned !== 'susmita dutta' && cleaned !== 'susmita') {
      onAskQuestion(topQuery.trim());
    }
  }

  function handleAskSubmit(e) {
    e.preventDefault();
    onAskQuestion(askText.trim());
    setAskText('');
  }

  return html`
    <div className="srp-page">
      <header className="srp-header">
        <div className="srp-top-row">
          <button
            type="button"
            className="srp-logo-btn"
            onClick=${() => onNavigate('search')}
            aria-label="Back to Google Search home"
            title="Google Search"
          >
            <span className="gw-b">G</span>
            <span className="gw-r">o</span>
            <span className="gw-y">o</span>
            <span className="gw-b">g</span>
            <span className="gw-g">l</span>
            <span className="gw-r">e</span>
          </button>

          <form className="srp-search-form" onSubmit=${handleTopSubmit} role="search">
            <div className="srp-search-pill">
              <input
                type="text"
                className="srp-search-input"
                value=${topQuery}
                onInput=${(e) => setTopQuery(e.target.value)}
                aria-label="Search query"
              />
              <button
                type="button"
                className="srp-icon-btn"
                onClick=${() => onNavigate('search')}
                title="Clear search"
                aria-label="Clear search"
              >
                <${IconClose} size=${18} />
              </button>
              <span className="srp-divider" aria-hidden="true"></span>
              <button
                type="button"
                className="srp-icon-btn"
                onClick=${() => onNavigate('ask-ai')}
                title="Ask AI"
                aria-label="Open Ask AI"
              >
                <${IconGoogleMic} size=${20} />
              </button>
              <button
                type="button"
                className="srp-icon-btn"
                onClick=${() => onNavigate('photobooth')}
                title="Polaroid Photo Booth"
                aria-label="Open Polaroid Photo Booth"
              >
                <${IconGoogleLens} size=${20} />
              </button>
            </div>
          </form>
        </div>

        <nav className="srp-tabs" aria-label="Search categories">
          <button type="button" className="srp-tab is-active" onClick=${() => onNavigate('results')}>
            All
          </button>
          <button type="button" className="srp-tab" onClick=${() => onNavigate('photobooth')}>
            Images
          </button>
          <button type="button" className="srp-tab" onClick=${() => onNavigate('music')}>
            Music
          </button>
          <button type="button" className="srp-tab" onClick=${() => onNavigate('magazine')}>
            News
          </button>
          <button type="button" className="srp-tab" onClick=${() => onNavigate('cricket')}>
            <${IconCricketBat} size=${15} />
            <span>Cricket</span>
          </button>
        </nav>
      </header>

      <div className="srp-main-grid">
        <section className="srp-ai-col" aria-label="AI Overview">
          <div className="srp-overview-head">
            <span className="srp-overview-sparkle">
              <${IconSparkle} size=${18} />
            </span>
            <span className="srp-overview-label">AI Overview</span>
            <button
              type="button"
              className="srp-mini-speaker"
              onClick=${() => onNavigate('music')}
              title="Open Song Playlist"
              aria-label="Open Song Playlist"
            >
              <${IconSpeaker} size=${16} />
            </button>
          </div>

          <div className="srp-entity-row">
            <button
              type="button"
              className="srp-big-speaker"
              onClick=${() => onNavigate('music')}
              title="Open Song Playlist"
              aria-label="Open Song Playlist"
            >
              <${IconSpeaker} size=${22} />
            </button>
            <div>
              <h1 className="srp-entity-title">${CONFIG.fullName}</h1>
              <p className="srp-entity-phonetic">/ˌsʊsˈmɪtə ˈdʌtə/</p>
            </div>
          </div>

          <p className="srp-overview-copy">
            <strong>${CONFIG.fullName}</strong> —{' '}
            <button
              type="button"
              className="srp-birthday-highlight"
              onClick=${() => onNavigate('magazine')}
            >
              Birthday: 8th December 1982
            </button>{' '}
            celebrated with a personal birthday tribute edition, a curated retro soundtrack, instant Polaroid keepsakes, and a backyard cricket match.
          </p>

          <h2 className="srp-subhead">Highlights</h2>
          <ul className="srp-bullets">
            <li>
              <strong>Birthday Edition:</strong>{' '}
              <button type="button" className="srp-inline-link" onClick=${() => onNavigate('magazine')}>
                The Birthday Times — 8th December 1982
              </button>
            </li>
            <li>
              <strong>Song Playlist:</strong>{' '}
              <button type="button" className="srp-inline-link" onClick=${() => onNavigate('music')}>
                Her Soundtrack (9 retro players)
              </button>
            </li>
            <li>
              <strong>Polaroid Booth:</strong>{' '}
              <button type="button" className="srp-inline-link" onClick=${() => onNavigate('photobooth')}>
                Little Moments, Big Memories
              </button>
            </li>
            <li>
              <strong>Backyard Match:</strong>{' '}
              <button type="button" className="srp-inline-link" onClick=${() => onNavigate('cricket')}>
                Let’s Play Some Cricket
              </button>
            </li>
          </ul>
        </section>

        <aside className="srp-side-col" aria-label="Search results">
          <button type="button" className="srp-side-card" onClick=${() => onNavigate('magazine')}>
            <div className="srp-side-source">
              <span className="srp-side-badge">T</span>
              <span>The Birthday Times</span>
            </div>
            <h3>Birthday: 8th December 1982</h3>
            <p>Open Susmita’s tribute magazine with candles, letter, and memories.</p>
          </button>

          <button type="button" className="srp-side-card" onClick=${() => onNavigate('cricket')}>
            <div className="srp-side-source">
              <span className="srp-side-badge"><${IconCricketBat} size=${14} /></span>
              <span>Cricket</span>
            </div>
            <h3>Let’s Play Some Cricket</h3>
            <p>Choose Bat or Bowl in a quick birthday match.</p>
          </button>
        </aside>
      </div>

      <div className="srp-bottom-bar-wrap">
        <form className="srp-bottom-bar" onSubmit=${handleAskSubmit}>
          <button
            type="button"
            className="srp-upload-plus"
            onClick=${() => onNavigate('photobooth')}
            title="Upload / Polaroid Photo Booth"
            aria-label="Open Polaroid Photo Booth"
          >
            <${IconPlus} size=${20} />
          </button>

          <input
            type="text"
            className="srp-ask-input"
            value=${askText}
            onInput=${(e) => setAskText(e.target.value)}
            placeholder="Ask anything"
            aria-label="Ask anything"
          />

          <button
            type="submit"
            className="srp-bar-ico"
            title="Ask AI"
            aria-label="Ask anything"
          >
            <${IconMicMono} size=${18} />
          </button>
        </form>
      </div>
    </div>
  `;
}
