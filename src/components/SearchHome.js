import { html, useEffect, useRef, useState } from '../lib/html.js';
import { CONFIG } from '../config.js';
import { IconClose, IconGoogleLens, IconGoogleMic, IconSearch } from './Icons.js';

export function SearchHome({ onSearchSuccess }) {
  const [query, setQuery] = useState('');
  const [noMatch, setNoMatch] = useState(false);
  const [submittedQuery, setSubmittedQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  function runSearch(rawValue) {
    const cleaned = (rawValue ?? query).trim();
    setSubmittedQuery(cleaned);
    if (!cleaned) {
      setNoMatch(false);
      return;
    }

    const normalized = cleaned.toLowerCase().replace(/\s+/g, ' ');
    if (normalized === 'susmita dutta' || normalized === 'susmita') {
      setNoMatch(false);
      onSearchSuccess(CONFIG.fullName);
    } else {
      setNoMatch(true);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    runSearch(query);
  }

  return html`
    <div className="search-page">
      <div className="search-sunlight" aria-hidden="true"></div>
      <div className="search-botanical search-botanical--l" aria-hidden="true">
        <svg viewBox="0 0 120 220" fill="none">
          <path d="M18 210 C42 155, 58 95, 42 18" stroke="#c29b59" strokeWidth="1.6" opacity=".55" />
          <path d="M44 148 C72 135, 88 118, 92 98 C72 104, 54 122, 44 148Z" fill="#d9c39e" opacity=".45" />
          <path d="M48 98 C22 86, 12 68, 12 48 C30 56, 44 74, 48 98Z" fill="#e5d5b6" opacity=".55" />
          <path d="M45 58 C68 46, 82 32, 88 16 C68 20, 52 36, 45 58Z" fill="#d9c39e" opacity=".45" />
        </svg>
      </div>
      <div className="search-botanical search-botanical--r" aria-hidden="true">
        <svg viewBox="0 0 120 220" fill="none">
          <path d="M102 210 C78 155, 62 95, 78 18" stroke="#c29b59" strokeWidth="1.6" opacity=".55" />
          <path d="M76 148 C48 135, 32 118, 28 98 C48 104, 66 122, 76 148Z" fill="#d9c39e" opacity=".45" />
          <path d="M72 98 C98 86, 108 68, 108 48 C90 56, 76 74, 72 98Z" fill="#e5d5b6" opacity=".55" />
          <path d="M75 58 C52 46, 38 32, 32 16 C52 20, 68 36, 75 58Z" fill="#d9c39e" opacity=".45" />
        </svg>
      </div>

      <div className="search-shell">
        <header className="search-brand" aria-label="Search">
          <div className="google-wordmark" aria-label="Google">
            <span className="gw-b">G</span>
            <span className="gw-r">o</span>
            <span className="gw-y">o</span>
            <span className="gw-b">g</span>
            <span className="gw-g">l</span>
            <span className="gw-r">e</span>
          </div>
        </header>

        <form className="search-form" onSubmit=${handleSubmit} role="search">
          <div className="search-bar">
            <span className="search-icon">
              <${IconSearch} size=${20} />
            </span>

            <input
              ref=${inputRef}
              className="search-input"
              type="text"
              value=${query}
              onInput=${(e) => setQuery(e.target.value)}
              placeholder="Search Google or type Susmita Dutta"
              aria-label="Search"
              autoComplete="off"
            />

            ${query &&
            html`
              <button
                type="button"
                className="search-clear"
                onClick=${() => {
                  setQuery('');
                  setNoMatch(false);
                  inputRef.current && inputRef.current.focus();
                }}
                aria-label="Clear search"
              >
                <${IconClose} size=${18} />
              </button>
            `}

            <span className="search-tools-inline" aria-hidden="true">
              <${IconGoogleMic} size=${20} />
              <${IconGoogleLens} size=${20} />
            </span>
          </div>

          <div className="search-btn-row">
            <button type="submit" className="search-submit-btn">
              Google Search
            </button>
          </div>
        </form>

        ${!noMatch &&
        html`
          <p className="search-hint">
            Try searching for <strong>${CONFIG.fullName}</strong>
          </p>
        `}

        ${noMatch &&
        html`
          <section className="search-results" aria-live="polite">
            <p className="search-empty">
              No results for “${submittedQuery}”. Try searching${' '}
              <button
                type="button"
                className="search-suggest-link"
                onClick=${() => {
                  setQuery(CONFIG.fullName);
                  runSearch(CONFIG.fullName);
                }}
              >
                ${CONFIG.fullName}
              </button>
              .
            </p>
          </section>
        `}
      </div>
    </div>
  `;
}
