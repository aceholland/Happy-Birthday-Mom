import { html, useEffect, useRef, useState } from '../lib/html.js';
import { CONFIG } from '../config.js';
import { BackToSearch } from './NavDock.js';
import {
  IconCamera,
  IconClose,
  IconImage,
  IconSend,
  IconSparkle,
  IconSpeaker
} from './Icons.js';

const STARTER_PROMPTS = [
  'Write a birthday toast for Susmita',
  'What makes 8th December 1982 special?',
  'Suggest a song from Her Soundtrack'
];

function generateDemoReply(question, hasPhoto) {
  const q = (question || '').toLowerCase();

  if (hasPhoto && !q.trim()) {
    return 'What a warm photograph to share. It feels right at home in Susmita’s birthday keepsakes—tell me the memory behind this frame.';
  }

  if (hasPhoto) {
    return `A lovely memory to pair with your note (“${question.trim()}”). Here’s to many more sunlit moments for Susmita.`;
  }

  if (q.includes('toast') || q.includes('wish') || q.includes('birthday')) {
    return 'To Susmita Dutta, born 8th December 1982: may your year ahead be filled with gentle mornings, favorite songs, and laughter worth framing.';
  }

  if (q.includes('1982') || q.includes('december') || q.includes('birth')) {
    return '8th December 1982 marks the beginning of Susmita’s story—celebrated here with a tribute newspaper, a retro soundtrack, instant Polaroids, and cricket.';
  }

  if (q.includes('music') || q.includes('song') || q.includes('soundtrack')) {
    return 'Track 01 (December Morning) and Track 09 (Here’s to Susmita) are ready on Her Soundtrack, and you can upload your own songs to any of the nine players.';
  }

  return 'Today is dedicated to celebrating Susmita Dutta. Ask for a birthday note or attach a photograph to share a memory.';
}

async function callGeminiApi(apiKey, promptText, imageDataUrl) {
  const parts = [];
  parts.push({
    text:
      'You are a warm, concise birthday companion on a tribute site dedicated to Susmita Dutta (born 8th December 1982).' +
      (promptText ? `\n\nUser message: ${promptText}` : '\n\nRespond warmly to this uploaded photograph.')
  });

  if (imageDataUrl && imageDataUrl.startsWith('data:')) {
    const [meta, base64] = imageDataUrl.split(',');
    const mimeMatch = meta.match(/data:([^;]+);/);
    parts.push({
      inline_data: {
        mime_type: mimeMatch ? mimeMatch[1] : 'image/jpeg',
        data: base64
      }
    });
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts }] })
  });

  if (!res.ok) throw new Error(`API error ${res.status}`);
  const data = await res.json();
  const reply = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).filter(Boolean).join('\n');
  if (!reply) throw new Error('Empty API response');
  return reply;
}

export function AskAI({ onNavigate, initialPrompt = '', onClearInitialPrompt }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      text: `Happy Birthday, ${CONFIG.name}. Ask anything or share a photograph below.`
    }
  ]);
  const [input, setInput] = useState('');
  const [pendingPhoto, setPendingPhoto] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const [apiKey, setApiKey] = useState('');
  const [showApiBox, setShowApiBox] = useState(false);

  const [camOpen, setCamOpen] = useState(false);
  const [camMsg, setCamMsg] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const endRef = useRef(null);
  const handledPromptRef = useRef('');

  useEffect(() => {
    if (initialPrompt && handledPromptRef.current !== initialPrompt) {
      handledPromptRef.current = initialPrompt;
      sendMessage(initialPrompt);
      if (onClearInitialPrompt) onClearInitialPrompt();
    }
  }, [initialPrompt]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isTyping]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  function speakText(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.98;
    window.speechSynthesis.speak(utter);
  }

  function handleFilePick(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPendingPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function openQuickCam() {
    setCamMsg('');
    if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) {
      setCamMsg('Camera requires localhost or HTTPS. Use photo upload instead.');
      setCamOpen(true);
      return;
    }
    setCamOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false
      });
      streamRef.current = stream;
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch (_) {
      setCamMsg('Camera unavailable. Use photo upload instead.');
    }
  }

  function closeQuickCam() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCamOpen(false);
  }

  function snapQuickCam() {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
    setPendingPhoto(canvas.toDataURL('image/jpeg', 0.9));
    closeQuickCam();
  }

  async function sendMessage(overrideText = null) {
    const text = (overrideText !== null ? overrideText : input).trim();
    const photo = pendingPhoto;
    if (!text && !photo) return;

    const userMsg = { id: Date.now(), role: 'user', text, photo };
    setMessages((prev) => [...prev, userMsg]);
    if (overrideText === null) setInput('');
    setPendingPhoto('');
    setIsTyping(true);

    try {
      let replyText;
      if (apiKey.trim()) {
        replyText = await callGeminiApi(apiKey, text, photo);
      } else {
        await new Promise((r) => setTimeout(r, 420));
        replyText = generateDemoReply(text, !!photo);
      }
      setMessages((prev) => [...prev, { id: Date.now() + 1, role: 'assistant', text: replyText }]);
    } catch (_) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'assistant', text: generateDemoReply(text, !!photo) }
      ]);
    } finally {
      setIsTyping(false);
    }
  }

  return html`
    <div className="min-room min-room--ai">
      <${BackToSearch} onNavigate=${onNavigate} />

      <section className="ai-shell">
        <div className="ai-min-top">
          <div className="ai-min-title-row">
            <span className="srp-overview-sparkle"><${IconSparkle} size=${18} /></span>
            <h1>Ask Away</h1>
            <span className="ai-min-mode">${apiKey.trim() ? 'Live API' : 'Demo'}</span>
          </div>

          <button
            type="button"
            className="ai-min-api-btn"
            onClick=${() => setShowApiBox((s) => !s)}
          >
            ${showApiBox ? 'Hide key' : 'API key'}
          </button>
        </div>

        ${showApiBox &&
        html`
          <div className="ai-api-drawer">
            <input
              type="password"
              value=${apiKey}
              onInput=${(e) => setApiKey(e.target.value)}
              placeholder="Optional Gemini API key"
              aria-label="Gemini API key"
            />
          </div>
        `}

        <div className="ai-chips">
          ${STARTER_PROMPTS.map(
            (p) => html`
              <button
                key=${p}
                type="button"
                className="ai-chip"
                onClick=${() => sendMessage(p)}
              >
                ${p}
              </button>
            `
          )}
        </div>

        <div className="ai-chat-log" aria-live="polite">
          ${messages.map(
            (m) => html`
              <div key=${m.id} className=${'ai-msg ai-msg--' + m.role}>
                <div className="ai-bubble">
                  ${m.role === 'assistant' &&
                  html`
                    <div className="ai-bubble-head">
                      <span>AI Overview</span>
                      <button
                        type="button"
                        className="ai-speak-btn"
                        onClick=${() => speakText(m.text)}
                        aria-label="Read aloud"
                      >
                        <${IconSpeaker} size=${14} />
                      </button>
                    </div>
                  `}
                  ${m.photo &&
                  html`
                    <figure className="ai-msg-photo">
                      <img src=${m.photo} alt="Uploaded" />
                    </figure>
                  `}
                  ${m.text && html`<p>${m.text}</p>`}
                </div>
              </div>
            `
          )}

          ${isTyping &&
          html`
            <div className="ai-msg ai-msg--assistant">
              <div className="ai-bubble ai-typing">
                <span></span><span></span><span></span>
              </div>
            </div>
          `}
          <div ref=${endRef}></div>
        </div>

        ${camOpen &&
        html`
          <div className="ai-cam-modal">
            ${camMsg
              ? html`<p>${camMsg}</p>`
              : html`<video ref=${videoRef} autoPlay playsInline muted className="ai-cam-video"></video>`}
            <div className="ai-cam-actions">
              ${!camMsg &&
              html`
                <button type="button" className="btn pri" onClick=${snapQuickCam}>
                  Capture
                </button>
              `}
              <button type="button" className="btn" onClick=${closeQuickCam}>
                Close
              </button>
            </div>
          </div>
        `}

        ${pendingPhoto &&
        html`
          <div className="ai-pending-photo">
            <img src=${pendingPhoto} alt="Attached preview" />
            <span>Photo attached</span>
            <button
              type="button"
              className="ai-remove-photo"
              onClick=${() => setPendingPhoto('')}
              aria-label="Remove photo"
            >
              <${IconClose} size=${16} />
            </button>
          </div>
        `}

        <form
          className="ai-composer"
          onSubmit=${(e) => {
            e.preventDefault();
            sendMessage();
          }}
        >
          <label className="ai-tool-btn" title="Upload photograph">
            <${IconImage} size=${18} />
            <span className="sr-only">Upload photograph</span>
            <input
              type="file"
              accept="image/*"
              onChange=${(e) => handleFilePick(e.target.files?.[0])}
            />
          </label>

          <button
            type="button"
            className="ai-tool-btn"
            onClick=${openQuickCam}
            title="Camera"
            aria-label="Take photo with camera"
          >
            <${IconCamera} size=${18} />
          </button>

          <input
            type="text"
            className="ai-input"
            value=${input}
            onInput=${(e) => setInput(e.target.value)}
            placeholder="Ask anything…"
            aria-label="Message input"
          />

          <button type="submit" className="ai-send-icon-btn" disabled=${isTyping} aria-label="Send">
            <${IconSend} size=${18} />
          </button>
        </form>
      </section>
    </div>
  `;
}
