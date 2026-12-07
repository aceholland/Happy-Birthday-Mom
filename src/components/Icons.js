import { html } from '../lib/html.js';

export function IconSearch({ size = 20 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
    </svg>
  `;
}

export function IconClose({ size = 20 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
    </svg>
  `;
}

// Authentic Google Search 4-color microphone icon
export function IconGoogleMic({ size = 22 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M12 15c1.66 0 3-1.34 3-3V6c0-1.66-1.34-3-3-3S9 4.34 9 6v6c0 1.66 1.34 3 3 3z"/>
      <path fill="#34A853" d="M11 18.92h2V22h-2z"/>
      <path fill="#FBBC05" d="M7.05 16.87A6.96 6.96 0 0 1 5 12h2a4.98 4.98 0 0 0 1.46 3.54l-1.41 1.33z"/>
      <path fill="#EA4335" d="M12 17c-1.38 0-2.63-.56-3.54-1.46l-1.41 1.33A6.98 6.98 0 0 0 19 12h-2a5 5 0 0 1-5 5z"/>
    </svg>
  `;
}

// Authentic Google Lens camera icon
export function IconGoogleLens({ size = 22 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M18 10.48V6c0-1.1-.9-2-2-2H8L6 6H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h6.48a6 6 0 0 1-.48-2H4V8h2.83l1.76-2h7.41v4.48c.72.14 1.39.38 2 .72V10.48z"/>
      <circle cx="11" cy="13" r="3" fill="#EA4335"/>
      <circle cx="17.5" cy="17.5" r="2.2" fill="#34A853"/>
      <path fill="#FBBC05" d="M16 4h-2v2h2V4z"/>
    </svg>
  `;
}

export function IconSpeaker({ size = 18 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
    </svg>
  `;
}

export function IconSpeakerMuted({ size = 16 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
    </svg>
  `;
}

export function IconSparkle({ size = 18 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z"/>
    </svg>
  `;
}

export function IconPlus({ size = 20 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  `;
}

export function IconMicMono({ size = 18 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5zm6 6c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
    </svg>
  `;
}

export function IconCricketBat({ size = 20 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.5 3.5l6 6-8.5 8.5-6-6 8.5-8.5z" />
      <path d="M6 15l-3 6" />
      <circle cx="19" cy="18" r="2.2" />
    </svg>
  `;
}

export function IconCricketBall({ size = 20 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M6.8 6.8c3.2 2.4 8 7.2 10.4 10.4" strokeDasharray="2 2" />
    </svg>
  `;
}

export function IconPrev({ size = 18 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/>
    </svg>
  `;
}

export function IconNext({ size = 18 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/>
    </svg>
  `;
}

export function IconPlay({ size = 20 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5v14l11-7z"/>
    </svg>
  `;
}

export function IconPause({ size = 20 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
    </svg>
  `;
}

export function IconArrowLeft({ size = 16 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  `;
}

export function IconCamera({ size = 18 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  `;
}

export function IconImage({ size = 18 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="M21 15l-5-5L5 21" />
    </svg>
  `;
}

export function IconDownload({ size = 16 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  `;
}

export function IconEdit({ size = 14 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  `;
}

export function IconSend({ size = 18 }) {
  return html`
    <svg width=${size} height=${size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
    </svg>
  `;
}

