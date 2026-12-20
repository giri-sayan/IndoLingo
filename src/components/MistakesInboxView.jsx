import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, RotateCcw, X, Volume2, Heart, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../utils/audio';
import Mascot from './Mascot';

function getLanguageDistractorPool(selectedLanguage) {
  const pool = [];
  selectedLanguage?.units?.forEach(u => {
    u.lessons?.forEach(l => {
      l.questions?.forEach(q => {
        q.options?.forEach(o => {
          if (o?.text && !pool.includes(o.text)) {
            pool.push(o.text);
          }
        });
        if (q.targetSentence && !pool.includes(q.targetSentence)) {
          pool.push(q.targetSentence);
        }
      });
    });
  });

  if (selectedLanguage?.greeting && !pool.includes(selectedLanguage.greeting)) {
    pool.push(selectedLanguage.greeting);
  }
  if (pool.length < 4 && selectedLanguage?.alphabet) {
    selectedLanguage.alphabet.slice(0, 8).forEach(a => {
      const label = `${a.char} (${a.roman})`;
      if (!pool.includes(label)) pool.push(label);
    });
  }
  return pool;
}

function buildOptionsForMistake(mistake, selectedLanguage) {
  const correctText = mistake.answer || mistake.nativeWord;
  if (Array.isArray(mistake.originalOptions) && mistake.originalOptions.length >= 2) {
    const others = mistake.originalOptions.filter(opt => opt && opt !== correctText).slice(0, 3);
    if (others.length >= 1) {
      return [
        { text: correctText, correct: true },
        ...others.map(d => ({ text: d, correct: false }))
      ].sort(() => 0.5 - Math.random());
    }
  }

  const isEnglishPrompt = /^[A-Za-z0-9\s.,!?'"/-]+$/.test(correctText.trim());
  const isSingleChar = !isEnglishPrompt && correctText.trim().length <= 4 && !correctText.includes(' ');

  if (isSingleChar && selectedLanguage?.alphabet?.length >= 4) {
    const charDistractors = selectedLanguage.alphabet
      .map(a => a.char)
      .filter(ch => ch && ch !== correctText.trim())
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
    if (charDistractors.length >= 3) {
      return [
        { text: correctText, correct: true },
        ...charDistractors.map(d => ({ text: d, correct: false }))
      ].sort(() => 0.5 - Math.random());
    }
  }

  const pool = getLanguageDistractorPool(selectedLanguage);

  const filtered = pool
    .filter(item => {
      if (item === correctText) return false;
      const itemIsEnglish = /^[A-Za-z0-9\s.,!?'"/-]+$/.test(item.trim());
      if (isEnglishPrompt) return itemIsEnglish;
      if (isSingleChar) return item.trim().length <= 4 && !itemIsEnglish;
      return !itemIsEnglish || pool.length < 6;
    })
    .sort(() => 0.5 - Math.random())
    .slice(0, 3);

  while (filtered.length < 3) {
    const fallback = pool.find(item => item !== correctText && !filtered.includes(item)) || `Option ${filtered.length + 1}`;
    filtered.push(fallback);
  }

  return [
    { text: correctText, correct: true },
    ...filtered.map(d => ({ text: d, correct: false }))
  ].sort(() => 0.5 - Math.random());
}

export default function MistakesInboxView({
  selectedLanguage,
  onAwardActivity,
  onPracticeHeart,
  onNavigateLearn,
  theme = 'dark'
}) {
  const isDark = theme === 'dark';

  const [mistakes, setMistakes] = useState(() => {
    try {
      const raw = localStorage.getItem('bhasha_srs_mistakes');
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  });

  const [reviewQueue, setReviewQueue] = useState([]);
  const [isReviewing, setIsReviewing] = useState(false);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [feedback, setFeedback] = useState(null); // 'correct' | 'wrong'
  const [clearedCount, setClearedCount] = useState(0);
  const [reviewFinished, setReviewFinished] = useState(false);
  const reviewTimersRef = useRef([]);

  const clearReviewTimers = () => {
    reviewTimersRef.current.forEach(t => clearTimeout(t));
    reviewTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      reviewTimersRef.current.forEach(t => clearTimeout(t));
      sounds.stop();
    };
  }, []);

  useEffect(() => {
    if (!isReviewing) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        clearReviewTimers();
        sounds.stop();
        setIsReviewing(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isReviewing]);

  const activeMistakes = mistakes.filter(m => !m.langId || m.langId === selectedLanguage?.id);

  const handleCloseReview = () => {
    clearReviewTimers();
    sounds.stop();
    setIsReviewing(false);
  };

  const handleStartReview = () => {
    if (activeMistakes.length === 0) return;
    clearReviewTimers();
    sounds.playPop();
    const snapshot = activeMistakes.map(m => ({
      ...m,
      options: buildOptionsForMistake(m, selectedLanguage)
    }));
    setReviewQueue(snapshot);
    setIsReviewing(true);
    setReviewIdx(0);
    setSelectedAnswer(null);
    setFeedback(null);
    setClearedCount(0);
    setReviewFinished(false);
  };

  const currentMistake = reviewQueue[reviewIdx];

  const handleSelectOption = (opt) => {
    if (feedback) return;
    sounds.playPop();
    setSelectedAnswer(opt);

    if (opt.correct) {
      sounds.playCorrect();
      setFeedback('correct');
      setClearedCount(prev => prev + 1);

      try {
        const raw = localStorage.getItem('bhasha_srs_mistakes');
        const list = raw ? JSON.parse(raw) : [];
        const nextList = list.filter(item => item.id !== currentMistake.id && item.key !== currentMistake.key);
        localStorage.setItem('bhasha_srs_mistakes', JSON.stringify(nextList));
        setMistakes(nextList);
      } catch {}
    } else {
      sounds.playWrong();
      setFeedback('wrong');
    }

    const t = setTimeout(() => {
      if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      if (!opt.correct) {
        // Append missed mistake for retry as we advance, so the count transitions smoothly with the slide
        setReviewQueue(prev => [...prev, {
          ...currentMistake,
          options: buildOptionsForMistake(currentMistake, selectedLanguage)
        }]);
        setReviewIdx(prev => prev + 1);
        setSelectedAnswer(null);
        setFeedback(null);
      } else if (reviewIdx + 1 < reviewQueue.length) {
        setReviewIdx(prev => prev + 1);
        setSelectedAnswer(null);
        setFeedback(null);
      } else {
        sounds.playFanfare();
        confetti({ particleCount: 110, spread: 70, origin: { y: 0.6 } });
        setReviewFinished(true);
        onPracticeHeart?.();
        onAwardActivity?.(15, 10);
      }
    }, 1100);
    reviewTimersRef.current.push(t);
  };

  // Review Session Screen
  if (isReviewing && currentMistake) {
    const options = currentMistake.options || [];
    const normAnswer = (currentMistake.answer || '').split('(')[0].trim().toLowerCase();
    const normNative = (currentMistake.nativeWord || '').split('(')[0].trim().toLowerCase();
    const isSpoilerNative = normNative && normAnswer && (normAnswer === normNative || normAnswer.includes(normNative));
    const hideNativeText = isSpoilerNative && !feedback && !reviewFinished;
    const progressPct = reviewFinished
      ? 100
      : Math.min(100, Math.round(((reviewIdx + (feedback === 'correct' ? 1 : 0)) / Math.max(1, reviewQueue.length)) * 100));

    const reviewOverlay = (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Mistakes review session"
        className={`fixed inset-0 w-screen h-dvh z-50 flex flex-col justify-between p-4 sm:p-6 select-none overflow-y-auto no-scrollbar ${
          isDark ? 'bg-[#131f24] text-white' : 'bg-white text-slate-800'
        }`}
      >
        {/* Top Header */}
        <div className="max-w-2xl w-full mx-auto flex items-center justify-between gap-4 shrink-0">
          <button
            onClick={handleCloseReview}
            aria-label="Close review"
            className="p-2 rounded-2xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-6 h-6 stroke-[2.5]" />
          </button>

          <div className="flex-1 h-3.5 bg-slate-200 dark:bg-[#20333d] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#58cc02] transition-all duration-300 rounded-full"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs font-black text-rose-500 bg-rose-500/10 px-3 py-1 rounded-full">
            <Heart className="w-3.5 h-3.5 fill-current" />
            <span>+1 Heart</span>
          </div>
        </div>

        {/* Review Body */}
        <div className="max-w-md w-full mx-auto flex-1 flex flex-col justify-center items-center text-center py-6">
          {!reviewFinished ? (
            <div className="space-y-6 w-full animate-in zoom-in-95 duration-200">
              <span className="text-xs font-black uppercase tracking-widest text-[#ff4b4b] bg-rose-500/10 px-3 py-1 rounded-full">
                Mistake {reviewIdx + 1} of {reviewQueue.length}
              </span>

              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {currentMistake.prompt || 'What is the correct translation?'}
              </h2>

              {currentMistake.nativeWord && (
                <div className="flex items-center justify-center gap-2">
                  <span className={hideNativeText ? 'text-sm font-bold text-slate-400' : 'text-2xl font-black text-[#1cb0f6]'}>
                    {hideNativeText ? 'Listen to audio hint' : currentMistake.nativeWord}
                  </span>
                  <button
                    onClick={() => sounds.speak(currentMistake.nativeWord, selectedLanguage?.code || 'hi-IN', 0.9, currentMistake.roman)}
                    aria-label="Listen to pronunciation"
                    title="Listen"
                    className="p-2 rounded-xl bg-[#1cb0f6]/10 text-[#1cb0f6] hover:bg-[#1cb0f6] hover:text-white transition cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Shuffled Choices */}
              <div className="space-y-3 pt-2 text-left">
                {options.map((opt, i) => {
                  let btnStyle = isDark
                    ? 'bg-[#18262d] border-[#38464f] text-white hover:bg-[#20333d]'
                    : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50';

                  if (selectedAnswer === opt) {
                    btnStyle = opt.correct
                      ? 'bg-[#58cc02] border-[#58cc02] text-white'
                      : 'bg-[#ff4b4b] border-[#ff4b4b] text-white';
                  } else if (feedback === 'wrong' && opt.correct) {
                    btnStyle = 'border-[#58cc02] bg-[#58cc02]/15 text-[#58cc02]';
                  }

                  return (
                    <button
                      key={i}
                      onClick={() => handleSelectOption(opt)}
                      disabled={!!feedback}
                      className={`w-full p-4 rounded-2xl border-2 font-bold text-base transition shadow-sm active:translate-y-1 cursor-pointer flex items-center justify-between ${btnStyle}`}
                    >
                      <span>{opt.text}</span>
                      {selectedAnswer === opt && opt.correct && (
                        <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {feedback && currentMistake.meaning && (
                <div className={`p-3 rounded-2xl text-xs font-bold ${
                  feedback === 'correct'
                    ? 'bg-[#58cc02]/15 text-[#58cc02]'
                    : 'bg-rose-500/15 text-rose-500'
                }`}>
                  {currentMistake.meaning}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6 w-full flex flex-col items-center animate-in zoom-in-95 duration-300">
              <Mascot mood="cheering" size={130} outfit="royal" className="justify-center" />
              <div>
                <span className="text-xs font-black uppercase tracking-widest text-[#58cc02] bg-[#58cc02]/10 px-3 py-1 rounded-full">
                  Inbox Clear!
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2">
                  All Mistakes Resolved!
                </h2>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">
                  You cleared {clearedCount} {clearedCount === 1 ? 'mistake' : 'mistakes'}, restored +1 Heart, and earned +15 XP!
                </p>
              </div>

              <button
                onClick={handleCloseReview}
                className="w-full py-4 rounded-2xl bg-[#58cc02] hover:bg-[#46a302] text-white font-black text-sm uppercase tracking-wider shadow-[0_4px_0_#46a302] cursor-pointer"
              >
                BACK TO INBOX
              </button>
            </div>
          )}
        </div>

        <div className="h-6" />
      </div>
    );

    return typeof document !== 'undefined' ? createPortal(reviewOverlay, document.body) : reviewOverlay;
  }

  // Mistakes Inbox Main Dashboard
  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-16 select-none">
      {/* Compact Duolingo Mistakes Header */}
      <div className={`rounded-2xl border-2 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 ${
        isDark ? 'bg-[#18262d] border-[#2b3e48]' : 'bg-white border-slate-200'
      }`}>
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[#ff4b4b]/15 border border-[#ff4b4b]/30 text-[#ff4b4b] flex items-center justify-center shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-tight">
              Mistakes • {selectedLanguage?.name}
            </h1>
            <p className={`text-xs font-bold mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {activeMistakes.length > 0
                ? `${activeMistakes.length} ${activeMistakes.length === 1 ? 'mistake' : 'mistakes'} ready to clear for +1 Heart`
                : 'No active mistakes queued — great work!'}
            </p>
          </div>
        </div>

        {activeMistakes.length > 0 && (
          <button
            onClick={handleStartReview}
            className="w-full sm:w-auto px-5 py-3 rounded-xl btn-duo-green text-white font-black text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>CLEAR MISTAKES (+15 XP)</span>
          </button>
        )}
      </div>

      {activeMistakes.length > 0 ? (
        <div className={`rounded-2xl border-2 overflow-hidden ${
          isDark ? 'bg-[#18262d] border-[#2b3e48]' : 'bg-white border-slate-200'
        }`}>
          <div className={`px-4 py-3 border-b flex items-center justify-between ${
            isDark ? 'border-[#2b3e48] bg-[#131f24]/60' : 'border-slate-100 bg-slate-50'
          }`}>
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Recent Mistakes ({activeMistakes.length})
            </span>
          </div>

          <div className={`divide-y ${isDark ? 'divide-[#2b3e48]' : 'divide-slate-100'}`}>
            {activeMistakes.map((m, idx) => (
              <div
                key={m.id || idx}
                onClick={() => sounds.speak(m.nativeWord || m.answer, selectedLanguage?.code || 'hi-IN', 0.9, m.roman)}
                className={`px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer transition ${
                  isDark ? 'hover:bg-[#20333d]/60' : 'hover:bg-slate-50'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    {Array.isArray(m.originalOptions) && m.originalOptions.length >= 2 ? 'Multiple choice' : 'Practice mistake'}
                  </p>
                  <p className="text-base font-black text-slate-900 dark:text-white leading-snug break-words mt-0.5">
                    {m.nativeWord || m.answer}
                  </p>
                  <p className="text-xs font-bold text-slate-400 mt-0.5 break-words">
                    {m.roman ? `${m.roman} • ` : ''}{m.meaning && m.meaning !== m.prompt ? m.meaning : (m.prompt || 'Vocabulary question')}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      sounds.speak(m.nativeWord || m.answer, selectedLanguage?.code || 'hi-IN', 0.9, m.roman);
                    }}
                    aria-label={`Listen to ${m.nativeWord || m.answer}`}
                    title="Listen"
                    className="p-2 rounded-xl bg-slate-100 dark:bg-[#20333d] text-[#1cb0f6] hover:bg-slate-200 dark:hover:bg-[#2b3e48] transition cursor-pointer shrink-0"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ff4b4b] shrink-0" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className={`rounded-3xl p-8 sm:p-12 border-2 text-center space-y-5 ${
          isDark ? 'bg-[#18262d] border-[#38464f]' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex justify-center">
            <Mascot mood="happy" size={120} />
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#58cc02]/20 text-[#58cc02] text-xs font-black mb-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>All Clear!</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              Your Mistakes Inbox is Empty!
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 font-semibold max-w-md mx-auto mt-1 leading-relaxed">
              Great job! Whenever you miss a question in any {selectedLanguage?.name} lesson, it appears here so you can practice and master it anytime.
            </p>
          </div>

          <div className="pt-2 flex justify-center">
            {onNavigateLearn && (
              <button
                onClick={onNavigateLearn}
                className="px-8 py-3.5 rounded-2xl bg-[#1cb0f6] hover:bg-[#1899d6] text-white font-black text-xs uppercase tracking-wider shadow-[0_4px_0_#127aa8] active:translate-y-1 transition cursor-pointer flex items-center gap-2"
              >
                <span>CONTINUE LEARNING PATH</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
