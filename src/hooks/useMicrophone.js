import { useCallback, useEffect, useRef, useState } from '../lib/html.js';

const TARGET_PERCENT = 55;
const SECONDS_PER_CANDLE = 0.32;

function median(values) {
  if (!values.length) return 0.002;
  const sorted = [...values].sort((a, b) => a - b);
  // Use lower 70% average to resist accidental taps during calibration
  const cutoff = Math.max(1, Math.ceil(sorted.length * 0.7));
  let sum = 0;
  for (let i = 0; i < cutoff; i++) sum += sorted[i];
  return sum / cutoff;
}

export function useMicrophone({
  totalCandles,
  extinguishedRef,
  onExtinguish,
  onBendChange,
  onStatusChange,
  disabled
}) {
  const [micState, setMicState] = useState('off');
  const meterRef = useRef(null);
  const sessionRef = useRef(null);
  const startingRef = useRef(false);
  const aliveRef = useRef(true);

  const stopMic = useCallback((nextState = 'off') => {
    const session = sessionRef.current;
    if (session) {
      sessionRef.current = null;
      cancelAnimationFrame(session.raf);
      session.stream.getTracks().forEach((t) => t.stop());
      try {
        session.ctx.close();
      } catch (_) {}
    }
    onBendChange(0);
    setMicState(nextState);
  }, [onBendChange]);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      stopMic('off');
    };
  }, [stopMic]);

  useEffect(() => {
    if (disabled && sessionRef.current) {
      stopMic('off');
    }
  }, [disabled, stopMic]);

  const startMic = useCallback(async () => {
    if (sessionRef.current || startingRef.current || disabled) return;

    const md = navigator.mediaDevices;
    if (!md || !md.getUserMedia) {
      setMicState('unavailable');
      onStatusChange('Microphone API is not available in this browser. Tap to blow works fully.');
      return;
    }

    if (!window.isSecureContext) {
      setMicState('unavailable');
      onStatusChange('Microphone needs HTTPS or localhost (http://localhost). Tap to blow works fully.');
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      setMicState('unavailable');
      onStatusChange('Web Audio is not supported in this browser. Tap to blow works fully.');
      return;
    }

    startingRef.current = true;
    let ctx = null;
    try {
      ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    } catch (_) {
      ctx = null;
    }

    setMicState('requesting');
    onStatusChange('Please allow microphone access when your browser prompts you.');

    try {
      let stream;
      try {
        stream = await md.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false
          }
        });
      } catch (constraintErr) {
        if (
          constraintErr &&
          (constraintErr.name === 'OverconstrainedError' ||
            constraintErr.name === 'NotSupportedError')
        ) {
          stream = await md.getUserMedia({ audio: true });
        } else {
          throw constraintErr;
        }
      }

      if (!aliveRef.current || extinguishedRef.current >= totalCandles) {
        stream.getTracks().forEach((t) => t.stop());
        if (ctx) {
          try { ctx.close(); } catch (_) {}
        }
        return;
      }

      if (!ctx) {
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      setMicState('calibrating');
      onStatusChange('Listening to the room… stay quiet for a moment.');

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.2;

      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyser);

      const buffer = new Float32Array(analyser.fftSize);
      const session = { stream, ctx, raf: 0 };
      sessionRef.current = session;

      const t0 = performance.now();
      let lastTime = t0;
      const samples = [];
      let threshold = null;
      let env = 0;
      let acc = extinguishedRef.current * SECONDS_PER_CANDLE;
      let bend = 0;
      let lastReportedBend = 0;

      const tick = (now) => {
        if (sessionRef.current !== session) return;

        analyser.getFloatTimeDomainData(buffer);
        let sumSq = 0;
        for (let i = 0; i < buffer.length; i++) {
          sumSq += buffer[i] * buffer[i];
        }
        const rms = Math.sqrt(sumSq / buffer.length);
        const dt = Math.min(0.1, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        const elapsed = now - t0;

        if (threshold === null) {
          // Skip initial 220ms startup settle frames
          if (elapsed > 220 && rms > 0) {
            samples.push(rms);
          }

          if (meterRef.current) {
            meterRef.current.style.width = Math.min(45, rms * 1800) + '%';
          }

          if (elapsed > 850) {
            const noiseFloor = median(samples);
            threshold = Math.max(noiseFloor * 2.2, noiseFloor + 0.0035, 0.0055);
            setMicState('listening');
            onStatusChange('Mic ready! Take a breath and blow steadily toward your microphone.');
            if (meterRef.current && meterRef.current.parentNode) {
              meterRef.current.parentNode.style.setProperty('--t', TARGET_PERCENT + '%');
            }
          }
        } else {
          // Smooth envelope: quick attack, gentle ~160ms release for natural puffs
          const alpha = rms > env ? Math.min(1, dt * 22) : Math.min(1, dt * 6);
          env = env + (rms - env) * alpha;

          // Scale meter so threshold lands cleanly at TARGET_PERCENT (55%)
          if (meterRef.current) {
            const ratio = env / threshold;
            const pct = ratio <= 1
              ? ratio * TARGET_PERCENT
              : TARGET_PERCENT + Math.min(100 - TARGET_PERCENT, (ratio - 1) * 28);
            meterRef.current.style.width = Math.max(0, Math.min(100, pct)) + '%';
          }

          const blowing = env > threshold;
          const intensity = blowing
            ? Math.min(1, 0.4 + ((env - threshold) / (threshold * 1.4)) * 0.6)
            : 0;

          if (blowing) {
            acc += dt;
          } else {
            acc = Math.max(extinguishedRef.current * SECONDS_PER_CANDLE, acc - dt * 0.15);
          }

          bend += (intensity - bend) * Math.min(1, dt * 10);
          if (Math.abs(bend - lastReportedBend) > 0.02) {
            lastReportedBend = bend;
            onBendChange(bend);
          }

          const nextExtinguished = Math.min(
            totalCandles,
            Math.floor(acc / SECONDS_PER_CANDLE)
          );
          if (nextExtinguished > extinguishedRef.current) {
            onExtinguish(nextExtinguished);
          }
        }

        session.raf = requestAnimationFrame(tick);
      };

      session.raf = requestAnimationFrame(tick);
    } catch (err) {
      stopMic('unavailable');
      if (ctx) {
        try { ctx.close(); } catch (_) {}
      }
      const errName = err && err.name;
      if (errName === 'NotAllowedError' || errName === 'SecurityError') {
        onStatusChange('Microphone permission was blocked. Allow microphone access in your browser site settings, or use Tap to blow.');
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        onStatusChange('No microphone was found on this device. Tap to blow works fully.');
      } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
        onStatusChange('Your microphone is busy in another app. Close the other app or use Tap to blow.');
      } else {
        onStatusChange('The microphone could not start. Tap to blow works fully.');
      }
    } finally {
      startingRef.current = false;
    }
  }, [disabled, extinguishedRef, onBendChange, onExtinguish, onStatusChange, stopMic, totalCandles]);

  const toggleMic = useCallback(() => {
    if (sessionRef.current || micState === 'requesting' || micState === 'calibrating' || micState === 'listening') {
      stopMic('off');
      onStatusChange('Microphone turned off. Enable it again or tap to blow.');
    } else {
      startMic();
    }
  }, [micState, onStatusChange, startMic, stopMic]);

  return {
    micState,
    meterRef,
    toggleMic,
    stopMic
  };
}

