import { html, useEffect, useRef, useState } from '../lib/html.js';
import { CONFIG } from '../config.js';
import { getBuiltInTrackUrl } from '../lib/audioSynth.js';
import { BackToSearch } from './NavDock.js';
import {
  IconEdit,
  IconNext,
  IconPause,
  IconPlay,
  IconPrev,
  IconSpeaker,
  IconSpeakerMuted
} from './Icons.js';

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
}

export function MusicRoom({ onNavigate }) {
  const [tracks, setTracks] = useState(() =>
    CONFIG.soundtrack.map((item, idx) => ({
      ...item,
      audioUrl: getBuiltInTrackUrl(idx),
      coverUrl: '',
      isCustom: false
    }))
  );

  const [activeIndex, setActiveIndex] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressMap, setProgressMap] = useState({});
  const [volumeMap, setVolumeMap] = useState(() =>
    Object.fromEntries(CONFIG.soundtrack.map((_, i) => [i, 0.8]))
  );
  const [editingSlot, setEditingSlot] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editArtist, setEditArtist] = useState('');

  const audioRef = useRef(null);
  const tracksRef = useRef(tracks);
  tracksRef.current = tracks;
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;
  const volumeMapRef = useRef(volumeMap);
  volumeMapRef.current = volumeMap;

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;

    const onTimeUpdate = () => {
      const idx = activeIndexRef.current;
      if (idx === null) return;
      setProgressMap((prev) => ({
        ...prev,
        [idx]: {
          current: audio.currentTime || 0,
          duration: Number.isFinite(audio.duration) ? audio.duration : 20
        }
      }));
    };

    const onLoadedMetadata = () => {
      const idx = activeIndexRef.current;
      if (idx === null) return;
      setProgressMap((prev) => ({
        ...prev,
        [idx]: {
          current: audio.currentTime || 0,
          duration: Number.isFinite(audio.duration) ? audio.duration : 20
        }
      }));
    };

    const onEnded = () => {
      const idx = activeIndexRef.current;
      if (idx === null) return;
      const nextIdx = (idx + 1) % tracksRef.current.length;
      playSlot(nextIdx, 0);
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  function playSlot(idx, resumeTime = null) {
    const audio = audioRef.current;
    const track = tracksRef.current[idx];
    if (!audio || !track) return;

    const sameTrack = activeIndexRef.current === idx && audio.src === track.audioUrl;
    if (!sameTrack) {
      audio.src = track.audioUrl;
      audio.load();
    }

    audio.volume = volumeMapRef.current[idx] ?? 0.8;
    if (resumeTime !== null) {
      audio.currentTime = resumeTime;
    }

    setActiveIndex(idx);
    activeIndexRef.current = idx;
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }

  function togglePlay(idx) {
    const audio = audioRef.current;
    if (!audio) return;

    if (activeIndex === idx) {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        audio.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    } else {
      playSlot(idx, progressMap[idx]?.current || 0);
    }
  }

  function handlePrev(idx) {
    const audio = audioRef.current;
    if (activeIndex === idx && audio && audio.currentTime > 2.5) {
      audio.currentTime = 0;
      return;
    }
    playSlot((idx - 1 + tracks.length) % tracks.length, 0);
  }

  function handleNext(idx) {
    playSlot((idx + 1) % tracks.length, 0);
  }

  function handleSeek(idx, nextTime) {
    setProgressMap((prev) => ({
      ...prev,
      [idx]: {
        current: nextTime,
        duration: prev[idx]?.duration || 20
      }
    }));

    if (activeIndex === idx && audioRef.current) {
      audioRef.current.currentTime = nextTime;
    }
  }

  function handleVolume(idx, nextVol) {
    setVolumeMap((prev) => ({ ...prev, [idx]: nextVol }));
    if (activeIndex === idx && audioRef.current) {
      audioRef.current.volume = nextVol;
    }
  }

  function openEditor(idx) {
    setEditingSlot(idx);
    setEditTitle(tracks[idx].title);
    setEditArtist(tracks[idx].artist);
  }

  function handleAudioUpload(idx, file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^.]+$/, '');
    setTracks((prev) =>
      prev.map((t, i) =>
        i === idx
          ? {
              ...t,
              audioUrl: url,
              title: editTitle.trim() || cleanName,
              isCustom: true
            }
          : t
      )
    );
    if (!editTitle.trim()) setEditTitle(cleanName);
    if (activeIndex === idx && audioRef.current) {
      audioRef.current.src = url;
      audioRef.current.load();
      if (isPlaying) audioRef.current.play().catch(() => {});
    }
  }

  function handleCoverUpload(idx, file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setTracks((prev) => prev.map((t, i) => (i === idx ? { ...t, coverUrl: url } : t)));
  }

  function saveEditor(idx) {
    setTracks((prev) =>
      prev.map((t, i) =>
        i === idx
          ? {
              ...t,
              title: editTitle.trim() || t.title,
              artist: editArtist.trim() || t.artist
            }
          : t
      )
    );
    setEditingSlot(null);
  }

  return html`
    <div className="min-room min-room--music">
      <${BackToSearch} onNavigate=${onNavigate} />

      <header className="min-header">
        <span className="eyebrow">THE SOUNDTRACK TO HOME</span>
        <h1>Mumma’s mixtape</h1>
        <p>For the songs you hum, and the memories I keep.</p>
      </header>

      <section className="mp3-grid" aria-label="Playlist">
        ${tracks.map((track, idx) => {
          const playingThis = activeIndex === idx && isPlaying;
          const prog = progressMap[idx] || { current: 0, duration: 20 };
          const dur = prog.duration || 20;
          const cur = Math.min(prog.current || 0, dur);
          const vol = volumeMap[idx] ?? 0.8;

          return html`
            <article
              key=${track.id}
              className=${'mp3-card' + (playingThis ? ' is-playing' : '')}
            >
              <div className="mp3-screen cd-sleeve" style=${{ '--disc-color': track.color }}>
                <span className="cd-sleeve-label">MUMMA’S COLLECTION</span>
                <div className="compact-disc" aria-label=${playingThis ? 'CD spinning' : 'CD paused'}>
                  ${track.coverUrl && html`<img src=${track.coverUrl} alt="" className="cd-cover-art" />`}
                  <div className="cd-label"><span>with love</span><strong>${String(idx + 1).padStart(2, '0')}</strong><span>FOR MUMMA</span></div>
                  <i className="cd-hole"></i>
                </div>
                <div className="cd-bottom-label"><span>${track.mood}</span><span>${playingThis ? 'NOW SPINNING ♫' : 'PRESS PLAY ↗'}</span></div>
              </div>

              <div className="mp3-meta">
                <div>
                  <h2 className="mp3-title">${track.title}</h2>
                  <p className="mp3-artist">${track.artist}</p>
                </div>
                <button
                  type="button"
                  className="mp3-edit-btn"
                  onClick=${() => openEditor(idx)}
                  title="Edit or replace song"
                  aria-label=${`Edit ${track.title}`}
                >
                  <${IconEdit} size=${14} />
                </button>
              </div>

              <div className="mp3-scrub-wrap">
                <input
                  type="range"
                  className="mp3-scrub"
                  min="0"
                  max=${dur}
                  step="0.1"
                  value=${cur}
                  onInput=${(e) => handleSeek(idx, Number(e.target.value))}
                  aria-label=${`Seek ${track.title}`}
                />
                <div className="mp3-times">
                  <span>${formatTime(cur)}</span>
                  <span>-${formatTime(Math.max(0, dur - cur))}</span>
                </div>
              </div>

              <div className="mp3-transport">
                <button
                  type="button"
                  className="mp3-ctrl-btn"
                  onClick=${() => handlePrev(idx)}
                  aria-label="Previous"
                >
                  <${IconPrev} size=${20} />
                </button>

                <button
                  type="button"
                  className="mp3-ctrl-btn mp3-ctrl-btn--play"
                  onClick=${() => togglePlay(idx)}
                  aria-label=${playingThis ? 'Pause' : 'Play'}
                >
                  ${playingThis ? html`<${IconPause} size=${22} />` : html`<${IconPlay} size=${22} />`}
                </button>

                <button
                  type="button"
                  className="mp3-ctrl-btn"
                  onClick=${() => handleNext(idx)}
                  aria-label="Next"
                >
                  <${IconNext} size=${20} />
                </button>
              </div>

              <div className="mp3-vol-wrap">
                <span className="mp3-vol-ico">
                  ${vol === 0 ? html`<${IconSpeakerMuted} size=${14} />` : html`<${IconSpeaker} size=${14} />`}
                </span>
                <input
                  type="range"
                  className="mp3-vol"
                  min="0"
                  max="1"
                  step="0.02"
                  value=${vol}
                  onInput=${(e) => handleVolume(idx, Number(e.target.value))}
                  aria-label=${`Volume for ${track.title}`}
                />
                <span className="mp3-vol-ico"><${IconSpeaker} size=${14} /></span>
              </div>

              ${editingSlot === idx &&
              html`
                <div className="mp3-editor" role="dialog" aria-label=${`Edit track ${idx + 1}`}>
                  <h3>Track ${idx + 1}</h3>
                  <label>
                    Title
                    <input
                      type="text"
                      value=${editTitle}
                      onInput=${(e) => setEditTitle(e.target.value)}
                    />
                  </label>
                  <label>
                    Subtitle
                    <input
                      type="text"
                      value=${editArtist}
                      onInput=${(e) => setEditArtist(e.target.value)}
                    />
                  </label>
                  <label className="mp3-file-btn">
                    Upload audio file
                    <input
                      type="file"
                      accept="audio/*"
                      onChange=${(e) => handleAudioUpload(idx, e.target.files?.[0])}
                    />
                  </label>
                  <label className="mp3-file-btn">
                    Upload cover image
                    <input
                      type="file"
                      accept="image/*"
                      onChange=${(e) => handleCoverUpload(idx, e.target.files?.[0])}
                    />
                  </label>
                  <div className="mp3-editor-actions">
                    <button type="button" className="btn" onClick=${() => setEditingSlot(null)}>
                      Cancel
                    </button>
                    <button type="button" className="btn pri" onClick=${() => saveEditor(idx)}>
                      Save
                    </button>
                  </div>
                </div>
              `}
            </article>
          `;
        })}
      </section>
    </div>
  `;
}
