import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Volume2, Play, X, RotateCcw, Eye, EyeOff, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../utils/audio';
import { MATRA_TABLES } from '../data/innovations';
import Mascot from './Mascot';

function getConsonantStem(consonant, langId) {
  if (!consonant?.roman) return '';
  const primary = consonant.roman.split('/')[0].trim();
  if (langId === 'punjabi' && primary.length > 4) {
    if (primary.startsWith('ng')) return 'ng';
    return primary[1] === 'h' ? primary.slice(0, 2) : primary.slice(0, 1);
  }
  return primary.replace(/(?:a|o)$/i, '');
}

function LetterTracingCanvas({ char, isDark, onTraceComplete }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const hasDrawnRef = useRef(false);
  const [showGhost, setShowGhost] = useState(true);
  const [strokeCount, setStrokeCount] = useState(0);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hasDrawnRef.current = false;
    setStrokeCount(0);
  };

  useEffect(() => {
    clearCanvas();
  }, [char]);

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pos = getPos(e);
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#1cb0f6';
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    hasDrawnRef.current = true;
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (hasDrawnRef.current) {
      setStrokeCount(prev => {
        const next = prev + 1;
        if (next === 1) {
          onTraceComplete?.();
        }
        return next;
      });
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
          Trace Practice {strokeCount > 0 && '✓'}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowGhost(prev => !prev)}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-black flex items-center gap-1 border cursor-pointer transition ${
              isDark
                ? 'bg-[#20333d] border-[#38464f] text-slate-300 hover:text-white'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            {showGhost ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Guide</span>
          </button>
          <button
            type="button"
            onClick={clearCanvas}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-black flex items-center gap-1 border cursor-pointer transition ${
              isDark
                ? 'bg-[#20333d] border-[#38464f] text-slate-300 hover:text-white'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <div className={`relative w-56 h-56 mx-auto rounded-2xl border-2 overflow-hidden touch-none select-none flex items-center justify-center ${
        isDark ? 'bg-[#131f24] border-[#38464f]' : 'bg-slate-50 border-slate-200'
      }`}>
        {/* Subtle cross guideline */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className={`w-full h-px border-t border-dashed ${isDark ? 'border-[#2b3e48]' : 'border-slate-300'}`} />
        </div>
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className={`h-full w-px border-l border-dashed ${isDark ? 'border-[#2b3e48]' : 'border-slate-300'}`} />
        </div>

        {/* Faint character trace outline */}
        {showGhost && (
          <span
            aria-hidden="true"
            className={`text-8xl font-black pointer-events-none select-none ${
              isDark ? 'text-slate-700/60' : 'text-slate-300/80'
            }`}
          >
            {char}
          </span>
        )}

        <canvas
          ref={canvasRef}
          width={224}
          height={224}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
        />
      </div>
    </div>
  );
}

export default function LettersView({ selectedLanguage, onAwardActivity, theme = 'dark' }) {
  const isDark = theme === 'dark';
  const langId = selectedLanguage?.id || 'hindi';

  const [filter, setFilter] = useState('all'); // 'all' | 'vowel' | 'consonant'
  const [selectedLetter, setSelectedLetter] = useState(null);
  const [activeMatraChar, setActiveMatraChar] = useState(null);
  const [selectedBlenderConsonant, setSelectedBlenderConsonant] = useState(null);
  const [voiceWarning, setVoiceWarning] = useState(false);

  const [letterMastery, setLetterMastery] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bhasha_letter_mastery') || '{}');
    } catch {
      return {};
    }
  });

  // Practice Quiz States
  const [quizMode, setQuizMode] = useState(false);
  const [quizDeck, setQuizDeck] = useState([]);
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState(null);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [selectedQuizOption, setSelectedQuizOption] = useState(null);
  const quizTimersRef = useRef([]);

  const clearQuizTimers = () => {
    quizTimersRef.current.forEach(t => clearTimeout(t));
    quizTimersRef.current = [];
  };

  useEffect(() => {
    if (quizMode && typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, [quizMode, currentQuizIdx]);

  useEffect(() => {
    return () => {
      quizTimersRef.current.forEach(t => clearTimeout(t));
      sounds.stop();
    };
  }, []);

  useEffect(() => {
    if (!quizMode && !selectedLetter) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (quizMode) {
          clearQuizTimers();
          sounds.stop();
          setQuizMode(false);
        } else if (selectedLetter) {
          sounds.stop();
          setSelectedLetter(null);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quizMode, selectedLetter]);

  const alphabet = selectedLanguage?.alphabet || [];
  const vowels = alphabet.filter(l => l.type === 'vowel');
  const consonants = alphabet.filter(l => l.type === 'consonant');

  const specials = alphabet.filter(l => l.type !== 'vowel' && l.type !== 'consonant');
  const letterSections = filter === 'vowel'
    ? [{ label: 'Vowels', items: vowels }]
    : filter === 'consonant'
    ? [{ label: 'Consonants', items: consonants }]
    : [
        ...(vowels.length ? [{ label: 'Vowels', items: vowels }] : []),
        ...(consonants.length ? [{ label: 'Consonants', items: consonants }] : []),
        ...(specials.length ? [{ label: 'Combinations', items: specials }] : [])
      ];
  const filteredCount = letterSections.reduce((acc, s) => acc + s.items.length, 0);

  const matraList = MATRA_TABLES[langId] || MATRA_TABLES.hindi || [];
  const activeConsonant = (selectedBlenderConsonant && consonants.some(c => c.char === selectedBlenderConsonant.char))
    ? selectedBlenderConsonant
    : consonants[0];

  const getMasteryLevel = (char) => {
    return Math.min(3, Math.max(0, letterMastery[`${langId}_${char}`] || 0));
  };

  const bumpMastery = (char, targetLevel, additive = false) => {
    const key = `${langId}_${char}`;
    setLetterMastery(prev => {
      const curr = prev[key] || 0;
      const next = additive ? Math.min(3, curr + targetLevel) : Math.max(curr, targetLevel);
      if (next === curr) return prev;
      const updated = { ...prev, [key]: next };
      localStorage.setItem('bhasha_letter_mastery', JSON.stringify(updated));
      if (curr === 0 && next > 0) {
        const prevCount = Number(localStorage.getItem('bhasha_akshara_count') || 0);
        localStorage.setItem('bhasha_akshara_count', String(prevCount + 1));
      }
      return updated;
    });
  };

  const masteredCount = alphabet.filter(a => getMasteryLevel(a.char) >= 2).length;

  const handlePlaySound = (char, roman = '') => {
    sounds.playPop();
    const res = sounds.speak(char, selectedLanguage?.code || 'hi-IN', 0.9, roman);
    setVoiceWarning(Boolean(res && res.ok && !res.hasVoice));
    bumpMastery(char, 1, false);
    try {
      const prev = Number(localStorage.getItem('bhasha_audio_count') || 0);
      localStorage.setItem('bhasha_audio_count', String(prev + 1));
    } catch {}
  };

  const handleStartQuiz = () => {
    sounds.playPop();
    if (!alphabet.length) return;

    const deck = [...alphabet].sort(() => 0.5 - Math.random()).slice(0, 8).map(letter => {
      const seenRomans = new Set([(letter.roman || '').toLowerCase()]);
      const distractors = [];
      for (const candidate of [...alphabet].sort(() => 0.5 - Math.random())) {
        const romanKey = (candidate.roman || '').toLowerCase();
        if (candidate.char !== letter.char && !seenRomans.has(romanKey)) {
          seenRomans.add(romanKey);
          distractors.push(candidate);
          if (distractors.length === 3) break;
        }
      }

      const options = [letter, ...distractors]
        .sort(() => 0.5 - Math.random())
        .map(opt => ({
          char: opt.char,
          roman: opt.roman,
          correct: opt.char === letter.char
        }));

      return { target: letter, options };
    });

    setQuizDeck(deck);
    setQuizMode(true);
    setCurrentQuizIdx(0);
    setQuizScore(0);
    setQuizFeedback(null);
    setQuizCompleted(false);
    setSelectedQuizOption(null);

    clearQuizTimers();
    if (deck[0]) {
      const t = setTimeout(() => {
        sounds.speak(deck[0].target.char, selectedLanguage?.code || 'hi-IN', 0.9, deck[0].target.roman);
      }, 250);
      quizTimersRef.current.push(t);
    }
  };

  const handleCloseQuiz = () => {
    clearQuizTimers();
    sounds.stop();
    setQuizMode(false);
  };

  const handleSelectQuizOption = (opt) => {
    if (quizFeedback) return;
    sounds.playPop();
    setSelectedQuizOption(opt);

    const currentItem = quizDeck[currentQuizIdx];
    if (opt.correct) {
      sounds.playCorrect();
      setQuizFeedback('correct');
      setQuizScore(prev => prev + 1);
      if (currentItem?.target?.char) {
        bumpMastery(currentItem.target.char, 1, true);
      }
    } else {
      sounds.playWrong();
      setQuizFeedback('wrong');
    }

    const t = setTimeout(() => {
      if (currentQuizIdx + 1 < quizDeck.length) {
        if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        const nextIdx = currentQuizIdx + 1;
        setCurrentQuizIdx(nextIdx);
        setQuizFeedback(null);
        setSelectedQuizOption(null);
        sounds.speak(quizDeck[nextIdx].target.char, selectedLanguage?.code || 'hi-IN', 0.9, quizDeck[nextIdx].target.roman);
      } else {
        sounds.playFanfare();
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        setQuizCompleted(true);
        onAwardActivity?.(15, 5);
      }
    }, 1050);
    quizTimersRef.current.push(t);
  };

  // Interactive Letters Quiz Modal
  if (quizMode) {
    const qItem = quizDeck[currentQuizIdx];

    const quizOverlay = (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Letters practice quiz"
        className={`fixed inset-0 w-screen h-dvh z-50 flex flex-col justify-between p-4 sm:p-6 select-none overflow-y-auto no-scrollbar ${
          isDark ? 'bg-[#131f24] text-white' : 'bg-white text-slate-800'
        }`}
      >
        <div className="max-w-2xl w-full mx-auto flex items-center justify-between gap-4">
          <button
            onClick={handleCloseQuiz}
            aria-label="Close quiz"
            className="p-2 rounded-2xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-6 h-6 stroke-[2.5]" />
          </button>

          <div className="flex-1 h-3.5 bg-slate-200 dark:bg-[#20333d] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#58cc02] transition-all duration-300 rounded-full"
              style={{ width: `${quizCompleted ? 100 : ((currentQuizIdx) / quizDeck.length) * 100}%` }}
            />
          </div>

          <span className="text-xs font-black text-amber-500 bg-amber-400/10 px-3 py-1 rounded-full">
            +15 XP
          </span>
        </div>

        <div className="max-w-lg w-full mx-auto flex-1 flex flex-col justify-center items-center text-center py-8">
          {!quizCompleted && qItem ? (
            <div key={currentQuizIdx} className="space-y-6 w-full animate-in zoom-in-95 duration-200">
              <span className="text-xs font-black uppercase tracking-widest text-slate-400">
                Letter {currentQuizIdx + 1} of {quizDeck.length} • Tap the matching sound
              </span>

              <div className="flex flex-col items-center justify-center">
                <button
                  onClick={() => sounds.speak(qItem.target.char, selectedLanguage?.code || 'hi-IN', 0.9, qItem.target.roman)}
                  className="w-36 h-36 rounded-3xl bg-slate-100 dark:bg-[#18262d] border-4 border-slate-300 dark:border-[#38464f] hover:border-[#1cb0f6] flex flex-col items-center justify-center shadow-xl group transition cursor-pointer"
                >
                  <span className="text-6xl font-black text-slate-900 dark:text-white group-hover:scale-105 transition">
                    {qItem.target.char}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-[#1cb0f6] font-bold mt-2">
                    <Volume2 className="w-4 h-4" />
                    <span>Listen</span>
                  </div>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3.5 pt-4">
                {qItem.options.map((opt, i) => {
                  let btnStyle = isDark
                    ? 'bg-[#18262d] border-[#38464f] text-white hover:bg-[#20333d]'
                    : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50';

                  if (selectedQuizOption === opt) {
                    btnStyle = opt.correct
                      ? 'bg-[#58cc02] border-[#58cc02] text-white'
                      : 'bg-[#ff4b4b] border-[#ff4b4b] text-white';
                  } else if (quizFeedback === 'wrong' && opt.correct) {
                    btnStyle = 'border-[#58cc02] bg-[#58cc02]/15 text-[#58cc02]';
                  }

                  return (
                    <button
                      key={`${currentQuizIdx}-${i}`}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        handleSelectQuizOption(opt);
                      }}
                      disabled={!!quizFeedback}
                      className={`p-5 rounded-2xl border-2 font-black text-lg sm:text-xl transition shadow-md active:translate-y-1 cursor-pointer focus:outline-none focus:ring-0 focus-visible:ring-2 focus-visible:ring-[#1cb0f6] ${btnStyle}`}
                    >
                      {opt.roman}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-6 w-full flex flex-col items-center animate-in zoom-in-95 duration-300">
              <Mascot mood="cheering" size={120} outfit="royal" className="justify-center" />
              <h2 className="text-3xl font-black text-slate-900 dark:text-white">
                Letter Practice Complete!
              </h2>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                You scored {quizScore} / {quizDeck.length} in {selectedLanguage.name}! Your character mastery bars leveled up!
              </p>
              <button
                onClick={handleCloseQuiz}
                className="w-full py-4 rounded-2xl bg-[#58cc02] hover:bg-[#46a302] text-white font-black text-sm uppercase tracking-wider shadow-[0_4px_0_#46a302] cursor-pointer"
              >
                CLAIM +15 XP &amp; +5 💎
              </button>
            </div>
          )}
        </div>

        <div className="h-6" />
      </div>
    );

    return typeof document !== 'undefined' ? createPortal(quizOverlay, document.body) : quizOverlay;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-16 select-none">
      {/* Compact Duolingo Characters Header (/characters parity) */}
      <div className="text-center space-y-3 pt-1 pb-2 max-w-[631px] mx-auto">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Let&apos;s learn {selectedLanguage.name}!
          </h1>
          <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
            Tap characters to hear &amp; trace • {masteredCount}/{alphabet.length} mastered
          </p>
        </div>

        <button
          onClick={handleStartQuiz}
          disabled={!alphabet.length}
          className="w-full h-[48px] px-6 rounded-2xl btn-duo-blue text-white font-black text-sm uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>LEARN THE LETTERS (+15 XP)</span>
        </button>
      </div>

      {voiceWarning && (
        <div className="px-4 py-2.5 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-500 text-xs font-bold text-center">
          Playing phonetic audio (no native {selectedLanguage.name} voice installed on this device).
        </div>
      )}

      {/* Selected Letter Tracing & Detail Modal (Portaled to document.body for full-viewport backdrop) */}
      {selectedLetter && (() => {
        const modalContent = (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Trace ${selectedLetter.char}`}
            onClick={() => { sounds.stop(); setSelectedLetter(null); }}
            className="fixed inset-0 w-screen h-dvh z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150 overflow-y-auto no-scrollbar"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-md rounded-3xl p-5 sm:p-6 border-2 space-y-4 shadow-2xl animate-in zoom-in-95 duration-150 ${
                isDark ? 'bg-[#18262d] border-[#1cb0f6]/70 text-white' : 'bg-white border-emerald-400 text-slate-900'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-16 h-16 rounded-2xl bg-[#1cb0f6]/10 border-2 border-[#1cb0f6] flex items-center justify-center text-4xl font-black text-[#1cb0f6] shrink-0">
                    {selectedLetter.char}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-black text-slate-900 dark:text-white">
                        Sound: {selectedLetter.roman}
                      </h3>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-500">
                        {selectedLetter.type}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                      {selectedLetter.sound || `Pronounced as "${selectedLetter.roman}" in ${selectedLanguage.name}.`}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => { sounds.stop(); setSelectedLetter(null); }}
                  aria-label="Close tracing pad"
                  className="p-2 rounded-2xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
                  title="Close Tracing Pad"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <LetterTracingCanvas
                char={selectedLetter.char}
                isDark={isDark}
                onTraceComplete={() => bumpMastery(selectedLetter.char, 1, false)}
              />

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  onClick={() => handlePlaySound(selectedLetter.char, selectedLetter.roman)}
                  className="flex-1 py-3 rounded-2xl bg-[#1cb0f6] hover:bg-[#1899d6] text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-[0_3px_0_#127aa8] active:translate-y-0.5 transition"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>LISTEN</span>
                </button>
                <button
                  onClick={() => { sounds.stop(); setSelectedLetter(null); }}
                  className="px-5 py-3 rounded-2xl btn-duo-green text-white font-black text-xs uppercase tracking-wider cursor-pointer"
                >
                  DONE
                </button>
              </div>
            </div>
          </div>
        );

        return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
      })()}

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-3 max-w-[631px] mx-auto">
        <div className="flex items-center gap-2 flex-wrap">
          {[
            { id: 'all', label: 'All Letters' },
            { id: 'vowel', label: 'Vowels' },
            { id: 'consonant', label: 'Consonants' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => { sounds.playPop(); setFilter(t.id); }}
              className={`px-4 py-2 rounded-2xl font-black text-xs uppercase tracking-wider transition cursor-pointer border-2 ${
                filter === t.id
                  ? 'bg-[#1cb0f6] border-[#1cb0f6] text-white shadow-md'
                  : isDark
                  ? 'bg-[#18262d] border-[#38464f] text-slate-300 hover:border-slate-400'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <span className="text-xs font-bold text-slate-400 hidden sm:inline">
          {filteredCount} Characters
        </span>
      </div>

      {/* Duolingo 5-Column Script Grids with Horizontal-Rule Section Headers */}
      <div className="space-y-6 max-w-[631px] mx-auto">
        {letterSections.map((section) => (
          <div key={section.label} className="space-y-3">
            <div className="flex items-center gap-4">
              <div className={`flex-1 h-0.5 ${isDark ? 'bg-[#2b3e48]' : 'bg-slate-200'}`} />
              <h2 className="text-sm font-black text-slate-700 dark:text-slate-200 tracking-wide">
                {section.label}
              </h2>
              <div className={`flex-1 h-0.5 ${isDark ? 'bg-[#2b3e48]' : 'bg-slate-200'}`} />
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {section.items.map((l, idx) => {
                const isSelected = selectedLetter?.char === l.char;
                const level = getMasteryLevel(l.char);
                const masteryPct = Math.round((level / 3) * 100);

                return (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedLetter(l);
                      handlePlaySound(l.char, l.roman);
                    }}
                    className={`min-h-[82px] px-2 py-2.5 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-between transition group relative cursor-pointer active:translate-y-0.5 ${
                      isSelected
                        ? 'border-[#1cb0f6] border-b-[#1899d6] bg-[#1cb0f6]/10'
                        : isDark
                        ? 'bg-[#131f24] border-[#38464f] border-b-[#27343b] hover:border-[#1cb0f6] text-white'
                        : 'bg-white border-slate-200 border-b-slate-300 hover:border-[#1cb0f6] text-slate-900'
                    }`}
                  >
                    <span className={`text-2xl sm:text-3xl font-black leading-tight group-hover:scale-105 transition-transform ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}>
                      {l.char}
                    </span>

                    <span className="text-[11px] font-bold text-slate-400 dark:text-slate-400 leading-tight mt-0.5">
                      {l.roman}
                    </span>

                    {/* Single Duolingo Mini Pill Mastery Bar */}
                    <div className={`w-full h-1.5 rounded-full overflow-hidden mt-2 ${
                      isDark ? 'bg-[#2b3e48]' : 'bg-slate-200'
                    }`} title={`Mastery ${level}/3`}>
                      <div
                        className="h-full bg-[#ffc800] rounded-full transition-all duration-300"
                        style={{ width: `${masteryPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Live Consonant + Matra Blender */}
      {matraList.length > 0 && activeConsonant && (
        <div className={`rounded-3xl p-6 border-2 space-y-4 ${
          isDark ? 'bg-[#18262d] border-[#38464f]' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Interactive Matra Blender
            </span>
            <h3 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
              Combine Any Consonant + Vowel Sign ({activeConsonant.char} + मात्रा)
            </h3>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
              Pick a consonant below, then tap any combined syllable to hear how Indian abugida scripts attach vowels!
            </p>
          </div>

          {/* Consonant Selector Grid (All Consonants Accessible Without Clipping) */}
          <div className="flex flex-wrap items-center gap-1.5 pb-1">
            {consonants.map((c, idx) => {
              const chosen = activeConsonant.char === c.char;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    sounds.playPop();
                    setSelectedBlenderConsonant(c);
                  }}
                  className={`px-3 py-1.5 rounded-2xl border-2 font-black text-sm transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
                    chosen
                      ? 'border-amber-400 bg-amber-400/15 text-amber-500'
                      : isDark
                      ? 'bg-[#20333d] border-[#2b3e48] text-slate-200 hover:border-amber-400/50'
                      : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-amber-400'
                  }`}
                >
                  <span>{c.char}</span>
                  <span className="text-[10px] font-bold opacity-70">{c.roman.split('/')[0]}</span>
                </button>
              );
            })}
          </div>

          {/* Combined Syllables Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {matraList.map((m, idx) => {
              const combinedGlyph = activeConsonant.char + m.sign;
              const stem = getConsonantStem(activeConsonant, langId);
              const combinedRoman = `${stem}${m.roman}`;

              return (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveMatraChar({ ...m, sample: combinedGlyph });
                    sounds.playPop();
                    sounds.speak(combinedGlyph, selectedLanguage?.code || 'hi-IN', 0.9, combinedRoman);
                  }}
                  className={`p-3 rounded-2xl border-2 flex flex-col items-center justify-center transition cursor-pointer ${
                    activeMatraChar?.sample === combinedGlyph
                      ? 'border-amber-400 bg-amber-400/15 text-amber-500 font-black'
                      : isDark
                      ? 'bg-[#20333d] border-[#2b3e48] hover:border-amber-400/50 text-white'
                      : 'bg-slate-50 border-slate-200 hover:border-amber-400 text-slate-800'
                  }`}
                >
                  <span className="text-2xl font-black">{combinedGlyph}</span>
                  <span className="text-xs font-black text-amber-500 mt-0.5">
                    {combinedRoman}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold">
                    {activeConsonant.char} + {m.sign}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
