import { html, useCallback, useEffect, useRef, useState } from '../lib/html.js';
import { playShutterSound } from '../lib/audioSynth.js';
import { loadPolaroids, savePolaroids } from '../lib/storage.js';
import { createPhotoPrint, getPrintGeometry, importImage } from '../lib/photoPrint.js';
import { STICKERS } from '../lib/stickers.js';
import { BackToSearch } from './NavDock.js';
import { IconCamera, IconClose, IconDownload, IconImage } from './Icons.js';

const FILTERS = [
  { id: 'warm', label: 'Golden', css: 'sepia(0.22) contrast(1.06) saturate(1.12)' },
  { id: 'bw', label: 'B&W', css: 'grayscale(1) contrast(1.14)' },
  { id: 'natural', label: 'Original', css: 'none' }
];

function download(src) {
  const link = document.createElement('a');
  link.href = src;
  link.download = `mumma-memories-${Date.now()}.png`;
  link.click();
}

export function PhotoBooth({ onNavigate }) {
  const [camState, setCamState] = useState('idle');
  const [camError, setCamError] = useState('');
  const [filterId, setFilterId] = useState('warm');
  const [flash, setFlash] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [layout, setLayout] = useState('strip');
  const [count, setCount] = useState(4);
  const [paper, setPaper] = useState('cream');
  const [caption, setCaption] = useState('Love you, Mumma');
  const [stickers, setStickers] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [preview, setPreview] = useState('');
  const [printed, setPrinted] = useState(null);
  const [gallery, setGallery] = useState(() => loadPolaroids());
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [rendering, setRendering] = useState(true);
  const [countdown, setCountdown] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const previewRef = useRef(null);
  const dragRef = useRef(null);
  const aliveRef = useRef(true);
  const flashTimer = useRef(null);
  const photoInputRef = useRef(null);
  const stickerInputRef = useRef(null);
  const photosRef = useRef(photos);
  photosRef.current = photos;
  const activeFilter = FILTERS.find((item) => item.id === filterId);
  const geometry = getPrintGeometry(layout, count);
  const selected = stickers.find((item) => item.id === selectedId);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      stopCamera();
      clearTimeout(flashTimer.current);
    };
  }, [stopCamera]);

  useEffect(() => {
    if (camState === 'live' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [camState]);

  useEffect(() => {
    let cancelled = false;
    setRendering(true);
    createPhotoPrint({ photos, layout, count, stickers, caption, paper, filter: activeFilter.css })
      .then((src) => { if (!cancelled) { setPreview(src); setRendering(false); } })
      .catch((error) => { if (!cancelled) { setNotice(error.message); setRendering(false); } });
    return () => { cancelled = true; };
  }, [photos, layout, count, stickers, caption, paper, activeFilter.css]);

  async function startCamera() {
    stopCamera();
    setCamError('');
    if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) {
      setCamError('Camera unavailable here. You can still add your photographs.');
      setCamState('unavailable');
      return;
    }
    setCamState('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 960 } }, audio: false
      });
      if (!aliveRef.current) { stream.getTracks().forEach((track) => track.stop()); return; }
      streamRef.current = stream;
      setCamState('live');
    } catch (error) {
      if (!aliveRef.current) return;
      setCamState('unavailable');
      setCamError(error.name === 'NotAllowedError'
        ? 'Camera permission is off. Allow it in your browser, or add photos below.'
        : 'We couldn’t open a camera. Add your favourite photos below.');
    }
  }

  function capture() {
    const video = videoRef.current;
    if (!video?.videoWidth || photosRef.current.length >= count) return false;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 800;
    const ctx = canvas.getContext('2d');
    const side = Math.min(video.videoWidth, video.videoHeight);
    ctx.translate(800, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, (video.videoWidth - side) / 2, (video.videoHeight - side) / 2, side, side, 0, 0, 800, 800);
    setPhotos((prev) => [...prev, { id: crypto.randomUUID(), src: canvas.toDataURL('image/jpeg', 0.9) }].slice(0, count));
    playShutterSound();
    setFlash(true);
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(false), 280);
    setNotice('One more little moment, kept.');
    return true;
  }

  useEffect(() => {
    if (!countdown) return;
    const timer = setTimeout(() => {
      if (countdown > 1) setCountdown(countdown - 1);
      else if (capture() && remaining > 1) { setRemaining(remaining - 1); setCountdown(3); }
      else { setCountdown(0); setRemaining(0); }
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdown, remaining]);

  async function uploadPhotos(files) {
    if (!files.length) return;
    setBusy(true);
    const added = [];
    const errors = [];
    for (const file of Array.from(files).slice(0, 6 - photos.length)) {
      try { added.push({ id: crypto.randomUUID(), src: await importImage(file) }); }
      catch (error) { errors.push(error.message); }
    }
    if (!aliveRef.current) return;
    const next = [...photosRef.current, ...added].slice(0, 6);
    setPhotos(next);
    if (next.length > count) {
      if (next.length > 4) { setLayout('grid'); setCount(6); }
      else setCount(next.length);
    }
    setNotice(errors.length ? errors.join(' ') : `${added.length} photos added. Arrange them just how you like.`);
    setBusy(false);
  }

  function addSticker(sticker) {
    if (stickers.length >= 20) { setNotice('Twenty little stickers! Remove one to make room.'); return; }
    const id = crypto.randomUUID();
    setStickers((prev) => [...prev, { ...sticker, id, x: 82, y: 13 + (prev.length % 5) * 16, size: 27, rotation: -12 }].slice(0, 20));
    setSelectedId(id);
  }

  async function uploadStickers(files) {
    setBusy(true);
    for (const file of Array.from(files).slice(0, 20 - stickers.length)) {
      try { const src = await importImage(file, 500); if (aliveRef.current) addSticker({ name: file.name, src }); }
      catch (error) { setNotice(error.message); }
    }
    if (aliveRef.current) setBusy(false);
  }

  function updateSticker(patch) {
    setStickers((prev) => prev.map((item) => item.id === selectedId ? { ...item, ...patch } : item));
  }

  function moveSticker(event, item) {
    if (!dragRef.current || dragRef.current.id !== item.id) return;
    const rect = previewRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, (event.clientX - rect.left) / rect.width * 100 - dragRef.current.dx));
    const y = Math.max(0, Math.min(100, (event.clientY - rect.top) / rect.height * 100 - dragRef.current.dy));
    setStickers((prev) => prev.map((entry) => entry.id === item.id ? { ...entry, x, y } : entry));
  }

  function reorder(index, direction) {
    setPhotos((prev) => {
      const next = [...prev];
      [next[index], next[index + direction]] = [next[index + direction], next[index]];
      return next;
    });
  }

  function printStrip() {
    if (!preview || photos.length !== count || rendering) return;
    const entry = { id: Date.now(), src: preview, caption: caption.trim() || 'Love you, Mumma', composed: true };
    setPrinted(entry);
    const thumbnail = new Image();
    thumbnail.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = Math.round(thumbnail.height * 320 / thumbnail.width);
      canvas.getContext('2d').drawImage(thumbnail, 0, 0, canvas.width, canvas.height);
      const saved = [{ ...entry, src: canvas.toDataURL('image/jpeg', 0.8) }, ...gallery].slice(0, 12);
      if (!aliveRef.current) return;
      setGallery(saved);
      setNotice(savePolaroids(saved)
        ? 'Fresh from the camera. Saved to your scrapbook on this browser.'
        : 'Your print is ready. Browser storage is full — download it to keep it.');
    };
    thumbnail.src = preview;
    setNotice('Printing a little piece of us…');
  }

  async function printOnPaper() {
    if (!preview || photos.length !== count || rendering) return;
    setPrinted({ id: Date.now(), src: preview, caption, composed: true });
    // Commit the current image before opening the browser's print dialog.
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    window.print();
  }

  return html`
    <div className="min-room min-room--booth">
      <${BackToSearch} onNavigate=${onNavigate} />
      <header className="min-header keepsake-heading">
        <span className="eyebrow">THE MUMMA MEMORY CLUB</span>
        <h1>A little moment.<br /><em>Yours to keep.</em></h1>
        <p>Make a face, steal a hug, take one more. There’s room for all of it.</p>
      </header>
      <div className="booth-layout">
        <div className="camera-column">
          <p className="hand-note">smile, Mumma! <span aria-hidden="true">↘</span></p>
          <section className="vintage-camera instant-camera" aria-label="Instant camera">
            <div className="cam-top-plate">
              <div className="cam-dial"></div><div className="cam-viewfinder"><div className="cam-viewfinder-glass"></div></div>
              <span className="cam-brand-tag">MUMMA · 1982</span>
              <button className="cam-top-shutter" onClick=${() => { setRemaining(1); setCountdown(3); }} disabled=${camState !== 'live' || photos.length >= count || countdown > 0 || busy} aria-label="Take a photo"></button>
            </div>
            <div className="cam-body">
              <img className="camera-decal camera-decal--flower" src=${STICKERS[2].src} alt="" />
              <img className="camera-decal camera-decal--heart" src=${STICKERS[1].src} alt="" />
              <div className="cam-lens-mount"><div className="cam-lens-ring"><div className="cam-lens-screen">
                ${flash && html`<div className="cam-flash" aria-hidden="true"></div>`}
                ${camState === 'live' ? html`<video ref=${videoRef} autoPlay playsInline muted className="cam-video" style=${{ filter: activeFilter.css }} aria-label="Live camera preview"></video>` : html`
                  <div className="cam-fallback"><${IconCamera} size=${35} /><p>${camError || 'A few seconds. A forever memory.'}</p>
                    <button className="btn" disabled=${camState === 'requesting'} onClick=${startCamera}>${camState === 'requesting' ? 'Opening…' : 'Open camera'}</button>
                  </div>`}
                ${countdown > 0 && html`<span className="camera-countdown" role="status">${countdown}</span>`}
              </div></div></div>
              <div className="cam-controls-strip">
                <div className="cam-filters" role="group" aria-label="Film tone">
                  ${FILTERS.map((item) => html`<button key=${item.id} className=${'cam-filter-pill' + (item.id === filterId ? ' is-active' : '')} aria-pressed=${item.id === filterId} onClick=${() => setFilterId(item.id)}>${item.label}</button>`)}
                </div>
                <div className="cam-action-row">
                  <button className="cam-capture-btn" onClick=${() => { setRemaining(count - photos.length); setCountdown(3); }} disabled=${camState !== 'live' || photos.length >= count || countdown > 0 || busy}><${IconCamera} size=${17} />Take a strip</button>
                  <button type="button" className="btn cam-upload-btn" disabled=${busy || countdown > 0 || photos.length >= 6} onClick=${() => photoInputRef.current.click()}><${IconImage} size=${16} />Add photos</button>
                  <input ref=${photoInputRef} hidden type="file" accept="image/*" multiple aria-label="Photo files" onChange=${(e) => { const files = [...e.target.files]; e.target.value = ''; uploadPhotos(files); }} />
                </div>
                ${countdown > 0 && html`<button className="cam-filter-pill" onClick=${() => { setCountdown(0); setRemaining(0); }}>Cancel timer</button>`}
              </div>
            </div>
            <div className="printer-mouth"><span></span><small>made of little moments</small></div>
          </section>
          <div className="camera-output" aria-live="polite">
            ${printed ? html`<div key=${printed.id} className="ejected-print"><img src=${printed.src} alt="Your printed photo strip with stickers" /><p>one for the memory box ♡</p></div>` : html`<p className="print-hint">Your memories will print out here.</p>`}
          </div>
        </div>

        <section className="strip-editor" aria-label="Photo strip editor">
          <div className="editor-title"><span className="eyebrow">01 / MAKE IT YOURS</span><h2>The little details</h2></div>
          <div className="strip-editor-body">
            <div className="strip-preview-wrap">
              <div ref=${previewRef} className=${'strip-preview ' + (layout === 'grid' ? 'strip-preview--grid' : '')} style=${{ aspectRatio: `${geometry.width}/${geometry.height}` }}>
                ${preview && html`<img className="composed-preview" src=${preview} alt="Live preview of your photo strip" draggable="false" />`}
                ${stickers.map((item) => html`<button key=${item.id} className=${'sticker-handle' + (selectedId === item.id ? ' is-selected' : '')} style=${{ left: `${item.x}%`, top: `${item.y}%`, width: `${item.size}%`, aspectRatio: '1', transform: `translate(-50%, -50%) rotate(${item.rotation}deg)` }} aria-label=${`Move ${item.name} sticker`} title="Drag to move. Arrow keys to nudge."
                  onClick=${() => setSelectedId(item.id)}
                  onPointerDown=${(e) => {
                    setSelectedId(item.id);
                    const rect = previewRef.current.getBoundingClientRect();
                    dragRef.current = { id: item.id, dx: (e.clientX - rect.left) / rect.width * 100 - item.x, dy: (e.clientY - rect.top) / rect.height * 100 - item.y };
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }} onPointerMove=${(e) => moveSticker(e, item)} onPointerUp=${() => { dragRef.current = null; }} onPointerCancel=${() => { dragRef.current = null; }}
                  onKeyDown=${(e) => {
                    const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
                    if (directions[e.key]) {
                      e.preventDefault();
                      const [dx, dy] = directions[e.key];
                      setStickers((prev) => prev.map((entry) => entry.id === item.id ? { ...entry, x: Math.max(0, Math.min(100, entry.x + dx)), y: Math.max(0, Math.min(100, entry.y + dy)) } : entry));
                    }
                  }}><span className="sr-only">${item.name}</span></button>`)}
              </div>
              <p className="preview-caption">a tiny preview of a very good day</p>
            </div>
            <div className="strip-settings">
              <label className="editor-field">Your paper
                <select value=${`${layout}-${count}`} disabled=${countdown > 0 || busy} onChange=${(e) => { const [nextLayout, nextCount] = e.target.value.split('-'); setLayout(nextLayout); setCount(Number(nextCount)); }}>
                  <option value="strip-2" disabled=${photos.length > 2}>Two little moments · strip</option>
                  <option value="strip-3" disabled=${photos.length > 3}>Three little moments · strip</option>
                  <option value="strip-4" disabled=${photos.length > 4}>Four little moments · strip</option>
                  <option value="grid-6">Six little moments · contact sheet</option>
                </select>
              </label>
              <div className="paper-swatches" role="group" aria-label="Paper colour">
                ${['cream', 'rose', 'sage'].map((color) => html`<button key=${color} className=${'paper-swatch paper-swatch--' + color} aria-pressed=${paper === color} aria-label=${`${color} paper`} onClick=${() => setPaper(color)}>${paper === color ? '✓' : ''}</button>`)}
                <span>choose a little colour</span>
              </div>
              <label className="editor-field">A note underneath<input type="text" value=${caption} maxLength="48" onInput=${(e) => setCaption(e.target.value)} /></label>
              <div className="photo-order"><span className="eyebrow">YOUR PHOTOS · ${photos.length}/${count}</span>
                <div className="photo-thumbnails">${photos.map((photo, i) => html`<div key=${photo.id} className="photo-thumbnail"><img src=${photo.src} alt=${`Photo ${i + 1}`} /><span>${i + 1}</span><div>
                  <button disabled=${i === 0 || countdown > 0} aria-label=${`Move photo ${i + 1} earlier`} onClick=${() => reorder(i, -1)}>←</button>
                  <button disabled=${countdown > 0} aria-label=${`Remove photo ${i + 1}`} onClick=${() => setPhotos((prev) => prev.filter((p) => p.id !== photo.id))}>×</button>
                  <button disabled=${i === photos.length - 1 || countdown > 0} aria-label=${`Move photo ${i + 1} later`} onClick=${() => reorder(i, 1)}>→</button>
                </div></div>`)}</div>
                ${photos.length < count && html`<p className="editor-tip">Add ${count - photos.length} more ${count - photos.length === 1 ? 'photo' : 'photos'} to fill your paper.</p>`}
              </div>
              <span className="eyebrow">02 / A LITTLE STICKER LOVE</span>
              <div className="sticker-tray">${STICKERS.map((item) => html`<button key=${item.name} onClick=${() => addSticker(item)} aria-label=${`Add ${item.name} sticker`}><img src=${item.src} alt="" /></button>`)}</div>
              <button type="button" className="sticker-upload" disabled=${busy} onClick=${() => stickerInputRef.current.click()}>+ Add your own stickers</button>
              <input ref=${stickerInputRef} hidden type="file" accept="image/*" multiple aria-label="Sticker files" onChange=${(e) => { const files = [...e.target.files]; e.target.value = ''; uploadStickers(files); }} />
              <p className="editor-tip">Drag a sticker on the print. Tap to resize or turn it.</p>
              ${selected && html`<div className="sticker-tools">
                <label>Size<input type="range" min="12" max="55" value=${selected.size} onInput=${(e) => updateSticker({ size: Number(e.target.value) })} /></label>
                <label>Turn<input type="range" min="-180" max="180" value=${selected.rotation} onInput=${(e) => updateSticker({ rotation: Number(e.target.value) })} /></label>
                <button className="text-button" onClick=${() => { setStickers((prev) => prev.filter((item) => item.id !== selectedId)); setSelectedId(null); }}>Remove sticker</button>
              </div>`}
              <div className="strip-actions">
                <button className="btn pri" disabled=${photos.length !== count || rendering || busy || countdown > 0} onClick=${printStrip}>Print my memories ↗</button>
                <button className="btn" disabled=${photos.length !== count || rendering || busy} onClick=${() => download(preview)}><${IconDownload} size=${15} /> Download PNG</button>
                <button className="text-button" disabled=${photos.length !== count || rendering || busy} onClick=${printOnPaper}>Print on paper</button>
              </div>
              <p className="editor-notice" role="status">${busy ? 'Opening your images…' : notice}</p>
            </div>
          </div>
        </section>
      </div>
      ${gallery.length > 0 && html`<section className="scrapbook-section" aria-label="Saved scrapbook"><span className="eyebrow">A FEW THINGS WORTH KEEPING</span><h2>Our memory box</h2><div className="scrapbook-grid">${gallery.map((item) => html`
        <article key=${item.id} className="saved-print"><img src=${item.src} alt=${item.caption || 'Saved memory'} /><p>${item.caption}</p><div className="polaroid-mini-actions">
          <button aria-label="Download saved print" onClick=${() => download(item.src)}><${IconDownload} size=${16} /></button>
          <button aria-label="Remove saved print" onClick=${() => { const next = gallery.filter((entry) => entry.id !== item.id); setGallery(next); savePolaroids(next); }}><${IconClose} size=${16} /></button>
        </div></article>`)}</div></section>`}
      ${printed && html`<img className="paper-print-target" src=${printed.src} alt="Photo strip for paper printing" />`}
    </div>
  `;
}
