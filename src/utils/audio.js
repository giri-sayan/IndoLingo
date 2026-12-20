import audioManifest from '../data/audioManifest.json';

const STUDIO_LANG_PREFIXES = new Set(['hi', 'ta', 'te', 'bn', 'kn', 'ml', 'mr', 'pa', 'gu']);

// Shared Indic script -> Roman phonetic transliterator (supports Devanagari, Bengali, Gurmukhi, Gujarati, Tamil, Telugu, Kannada, Malayalam)
export function transliterateIndic(str) {
  const blocks = [0x0900, 0x0980, 0x0A00, 0x0A80, 0x0B80, 0x0C00, 0x0C80, 0x0D00];
  const baseVowels = { 0x05: 'a', 0x06: 'aa', 0x07: 'i', 0x08: 'ee', 0x09: 'u', 0x0A: 'oo', 0x0B: 'ri', 0x0E: 'e', 0x0F: 'e', 0x10: 'ai', 0x12: 'o', 0x13: 'o', 0x14: 'au' };
  const matras = { 0x3E: 'aa', 0x3F: 'i', 0x40: 'ee', 0x41: 'u', 0x42: 'oo', 0x43: 'ri', 0x46: 'e', 0x47: 'e', 0x48: 'ai', 0x4A: 'o', 0x4B: 'o', 0x4C: 'au', 0x4D: '', 0x02: 'n', 0x01: 'n', 0x03: 'h', 0x70: 'n' };
  const cons = { 0x15: 'k', 0x16: 'kh', 0x17: 'g', 0x18: 'gh', 0x19: 'ng', 0x1A: 'ch', 0x1B: 'chh', 0x1C: 'j', 0x1D: 'jh', 0x1E: 'ny', 0x1F: 't', 0x20: 'th', 0x21: 'd', 0x22: 'dh', 0x23: 'n', 0x24: 't', 0x25: 'th', 0x26: 'd', 0x27: 'dh', 0x28: 'n', 0x29: 'n', 0x2A: 'p', 0x2B: 'ph', 0x2C: 'b', 0x2D: 'bh', 0x2E: 'm', 0x2F: 'y', 0x30: 'r', 0x31: 'r', 0x32: 'l', 0x33: 'l', 0x34: 'zh', 0x35: 'v', 0x36: 'sh', 0x37: 'sh', 0x38: 's', 0x39: 'h', 0x5C: 'd', 0x5D: 'dh', 0x5E: 'f', 0x5F: 'y' };
  const words = (str || '').trim().split(/\s+/);
  return words.map(w => {
    let out = '';
    const chars = [...w];
    for (let i = 0; i < chars.length; i++) {
      const cp = chars[i].codePointAt(0);
      const blk = blocks.find(b => cp >= b && cp <= b + 0x7F);
      if (blk === undefined) {
        out += chars[i];
        continue;
      }
      const off = cp - blk;
      if (baseVowels[off]) {
        out += baseVowels[off];
      } else if (matras[off] !== undefined) {
        out += (off === 0x02 && blk >= 0x0B80 && i === chars.length - 1) ? 'm' : matras[off];
      } else if (cons[off]) {
        out += cons[off];
        const nextCp = chars[i + 1]?.codePointAt(0);
        const nextBlk = nextCp !== undefined ? blocks.find(b => nextCp >= b && nextCp <= b + 0x7F) : undefined;
        const nextOff = nextBlk !== undefined ? nextCp - nextBlk : -1;
        const hasMatraNext = nextOff !== -1 && matras[nextOff] !== undefined;
        const isLast = i === chars.length - 1;
        // Dravidian scripts write pure word-final consonants with virama/pulli,
        // and standalone single consonants (e.g. क -> ka) always carry their inherent 'a'.
        if (!hasMatraNext && (!isLast || blk >= 0x0B80 || chars.length === 1)) out += 'a';
      }
    }
    const isTamilWord = [...w].some(ch => {
      const cp = ch.codePointAt(0);
      return cp >= 0x0B80 && cp <= 0x0BFF;
    });
    return isTamilWord ? out.replace(/ngk/g, 'ng').replace(/nr/g, 'ndr') : out;
  }).join(' ');
}

const LANG_NAME_KEYWORDS = {
  hi: 'hindi',
  ta: 'tamil',
  te: 'telugu',
  bn: 'bengali',
  kn: 'kannada',
  ml: 'malayalam',
  mr: 'marathi',
  pa: 'punjabi',
  gu: 'gujarati',
};

function sanitizeFallbackSpeech(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw.split(/\s+[-–—]\s+/)[0].split('/')[0].replace(/\s+/g, ' ').trim();
}

// Web Audio API synthesizer for playful Duolingo-style sound effects, resilient multilingual TTS & Mobile Haptics
class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.voices = [];
    this._speakTimer = null;
    this._activeUtterance = null;
    this._activeAudio = null;
    this._audioCache = new Map();
    this._playSeq = 0;
    this._speaking = false;
    this._listeners = new Set();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      this._refreshVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        this._refreshVoices();
      };
    }
  }

  _refreshVoices() {
    if (typeof window === 'undefined' || !window.speechSynthesis) return [];
    try {
      const live = window.speechSynthesis.getVoices();
      if (Array.isArray(live) && live.length > 0) {
        this.voices = live;
      }
      return this.voices;
    } catch {
      return [];
    }
  }

  _setSpeaking(val) {
    if (this._speaking === val) return;
    this._speaking = val;
    this._listeners.forEach((fn) => {
      try { fn(val); } catch {}
    });
  }

  onSpeakingChange(listener) {
    if (typeof listener !== 'function') return () => {};
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  get isSpeaking() {
    return this._speaking;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  vibrate(pattern = 10) {
    if (typeof window !== 'undefined' && typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(pattern);
      } catch {}
    }
  }

  playCorrect() {
    this.vibrate([15, 50, 20]);
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(523.25, now);
    osc1.frequency.exponentialRampToValueAtTime(659.25, now + 0.1);
    gain1.gain.setValueAtTime(0.25, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc1.connect(gain1);
    gain1.connect(this.ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.35);

    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(783.99, now + 0.12);
    gain2.gain.setValueAtTime(0.3, now + 0.12);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);
    osc2.start(now + 0.12);
    osc2.stop(now + 0.5);
  }

  playWrong() {
    this.vibrate([40, 40, 40]);
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.28);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playPop() {
    this.vibrate(8);
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.05);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playFanfare() {
    this.vibrate([20, 60, 20, 60, 50]);
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = this.ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const startTime = now + idx * 0.1;
      const duration = idx === notes.length - 1 ? 0.6 : 0.2;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.2, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration);
    });
  }

  stop() {
    this._playSeq += 1;
    if (this._speakTimer) {
      clearTimeout(this._speakTimer);
      this._speakTimer = null;
    }
    if (this._activeAudio) {
      try {
        this._activeAudio.pause();
        this._activeAudio.currentTime = 0;
      } catch {}
      this._activeAudio = null;
    }
    this._activeUtterance = null;
    this._setSpeaking(false);
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {}
    }
  }

  _getStudioAudioUrl(langCode = 'hi-IN', cleanText = '') {
    if (!cleanText) return null;
    const prefix = (langCode || 'hi-IN').toLowerCase().replace('_', '-').split('-')[0];
    const hash = audioManifest[`${prefix}|${cleanText}`];
    return hash ? `/audio/${prefix}/${hash}.mp3` : null;
  }

  _getCachedAudio(url) {
    let audio = this._audioCache.get(url);
    if (!audio) {
      audio = new Audio(url);
      audio.preload = 'auto';
      if (this._audioCache.size >= 60) {
        const oldestKey = this._audioCache.keys().next().value;
        this._audioCache.delete(oldestKey);
      }
      this._audioCache.set(url, audio);
    }
    return audio;
  }

  _findNativeVoice(langCode = 'hi-IN') {
    const voicesList = this._refreshVoices();
    if (!voicesList.length) return null;
    const normalized = (langCode || 'hi-IN').toLowerCase().replace('_', '-');
    const prefix = normalized.split('-')[0];
    const keyword = LANG_NAME_KEYWORDS[prefix] || '';
    return (
      voicesList.find(v => (v.lang || '').toLowerCase().replace('_', '-') === normalized) ||
      voicesList.find(v => (v.lang || '').toLowerCase().startsWith(prefix)) ||
      (keyword ? voicesList.find(v => (v.name || '').toLowerCase().includes(keyword)) : null) ||
      null
    );
  }

  _findFallbackVoice() {
    const voicesList = this._refreshVoices();
    if (!voicesList.length) return null;
    return (
      voicesList.find(v => (v.lang || '').toLowerCase().replace('_', '-') === 'en-in') ||
      voicesList.find(v => (v.lang || '').toLowerCase().startsWith('en-')) ||
      voicesList.find(v => (v.lang || '').toLowerCase() === 'en') ||
      voicesList[0] ||
      null
    );
  }

  hasVoice(langCode = 'hi-IN') {
    const prefix = (langCode || 'hi-IN').toLowerCase().replace('_', '-').split('-')[0];
    if (STUDIO_LANG_PREFIXES.has(prefix)) return true;
    if (typeof window === 'undefined' || !window.speechSynthesis) return false;
    return Boolean(this._findNativeVoice(langCode));
  }

  _speakViaSpeechSynthesis(cleanText, safeLangCode, safeRate, fallbackText = '') {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      return { ok: false, hasVoice: false, usedFallback: false, source: 'none' };
    }
    try {
      const synth = window.speechSynthesis;
      if (this._speakTimer) {
        clearTimeout(this._speakTimer);
        this._speakTimer = null;
      }
      const hadActiveSpeech = synth.speaking || synth.pending;
      if (hadActiveSpeech) {
        synth.cancel();
      }
      if (synth.paused) {
        synth.resume();
      }

      const explicitFallback = sanitizeFallbackSpeech(fallbackText);
      const hasIndic = /[\u0900-\u0D7F]/.test(cleanText);
      const phoneticFallback = explicitFallback || (hasIndic ? transliterateIndic(cleanText) : cleanText);

      const nativeVoice = this._findNativeVoice(safeLangCode);
      const fallbackVoice = this._findFallbackVoice();

      const dispatchUtterance = (spokenText, voice, lang, isFallbackAttempt) => {
        const utterance = new SpeechSynthesisUtterance(spokenText);
        utterance.lang = lang;
        utterance.rate = safeRate;
        if (voice) utterance.voice = voice;

        // Retain reference to prevent Chromium garbage-collecting the utterance mid-playback
        this._activeUtterance = utterance;
        utterance.onstart = () => this._setSpeaking(true);
        utterance.onend = () => {
          if (this._activeUtterance === utterance) {
            this._activeUtterance = null;
            this._setSpeaking(false);
          }
        };
        utterance.onerror = (ev) => {
          const skipRetry = ev?.error === 'canceled' || ev?.error === 'interrupted' || ev?.error === 'not-allowed';
          if (!skipRetry && !isFallbackAttempt && phoneticFallback && phoneticFallback !== spokenText) {
            dispatchUtterance(
              phoneticFallback,
              fallbackVoice,
              fallbackVoice?.lang || 'en-IN',
              true
            );
            return;
          }
          if (this._activeUtterance === utterance) {
            this._activeUtterance = null;
            this._setSpeaking(false);
          }
        };

        if (synth.paused) synth.resume();
        synth.speak(utterance);
      };

      const startPlayback = () => {
        this._speakTimer = null;
        if (nativeVoice) {
          dispatchUtterance(cleanText, nativeVoice, nativeVoice.lang || safeLangCode, false);
        } else {
          dispatchUtterance(
            phoneticFallback || cleanText,
            fallbackVoice,
            fallbackVoice?.lang || 'en-IN',
            true
          );
        }
      };

      // Defer slightly after cancel() to avoid Chromium/Android silently dropping the new utterance
      if (hadActiveSpeech) {
        this._speakTimer = setTimeout(startPlayback, 45);
      } else {
        startPlayback();
      }

      return { ok: true, hasVoice: Boolean(nativeVoice), usedFallback: !nativeVoice, source: 'tts' };
    } catch (e) {
      console.warn('Speech synthesis error:', e);
      this._setSpeaking(false);
      return { ok: false, hasVoice: false, usedFallback: false, source: 'tts' };
    }
  }

  speak(text, langCode = 'hi-IN', rate = 0.9, fallbackText = '') {
    if (this.muted || typeof window === 'undefined') {
      return { ok: false, hasVoice: false, usedFallback: false, source: 'none' };
    }
    if (!text || typeof text !== 'string' || !text.trim()) {
      return { ok: false, hasVoice: false, usedFallback: false, source: 'none' };
    }

    const safeLangCode = typeof langCode === 'string' && langCode ? langCode : 'hi-IN';
    const parenMatch = text.match(/\(([^)]+)\)/);
    const cleanText = (text.includes('(') ? text.split('(')[0] : text).trim() || text.trim();
    const resolvedFallback = sanitizeFallbackSpeech(fallbackText) || (parenMatch ? sanitizeFallbackSpeech(parenMatch[1]) : '');
    const safeRate = Math.max(0.4, Math.min(1.5, rate));

    // Play Duolingo-style hosted neural MP3 first (consistent native accent on every device/OS)
    const studioUrl = this._getStudioAudioUrl(safeLangCode, cleanText);
    if (studioUrl && typeof Audio !== 'undefined') {
      this.stop();
      const mySeq = this._playSeq;
      try {
        const audio = this._getCachedAudio(studioUrl);
        this._activeAudio = audio;
        audio.currentTime = 0;
        audio.playbackRate = safeRate <= 0.7 ? 0.68 : (safeRate < 0.9 ? safeRate : 1.0);
        if ('preservesPitch' in audio) audio.preservesPitch = true;

        const finish = () => {
          if (this._playSeq !== mySeq) return;
          if (this._activeAudio === audio) this._activeAudio = null;
          this._setSpeaking(false);
        };
        const fallbackToTts = () => {
          if (this._playSeq !== mySeq) return;
          if (this._activeAudio === audio) this._activeAudio = null;
          this._speakViaSpeechSynthesis(cleanText, safeLangCode, safeRate, resolvedFallback);
        };

        audio.onplaying = () => {
          if (this._playSeq === mySeq) this._setSpeaking(true);
        };
        audio.onended = finish;
        audio.onerror = fallbackToTts;

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch((err) => {
            if (this._playSeq !== mySeq) return;
            if (err?.name === 'AbortError') return;
            if (err?.name === 'NotAllowedError') {
              // Browser autoplay blocked before user gesture; wait quietly for manual tap
              finish();
              return;
            }
            fallbackToTts();
          });
        }
        return { ok: true, hasVoice: true, usedFallback: false, source: 'studio' };
      } catch {
        // Fall through to Web Speech API if HTML5 Audio throws synchronously
      }
    }

    return this._speakViaSpeechSynthesis(cleanText, safeLangCode, safeRate, resolvedFallback);
  }
}

export const sounds = new SoundFX();
