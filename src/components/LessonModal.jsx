import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Heart, Volume2, CheckCircle2, XCircle, Keyboard, Share2, Timer, Turtle, Check, Target } from 'lucide-react';
import confetti from 'canvas-confetti';
import Mascot from './Mascot';
import CourseFlagIcon from './CourseFlagIcon';
import { sounds, transliterateIndic } from '../utils/audio';

function getFallbackRoman(q) {
  if (!q) return '';
  if (q.targetRoman) return q.targetRoman;
  const audioNorm = (q.audioText || '').split('(')[0].trim().toLowerCase();
  if (audioNorm && Array.isArray(q.options)) {
    const correctOpt = q.options.find(o => o.correct)?.text || '';
    const optPrefix = (correctOpt.includes('(') ? correctOpt.split('(')[0] : correctOpt).trim().toLowerCase();
    const paren = correctOpt.match(/\(([^)]+)\)/)?.[1];
    if (paren && optPrefix && (optPrefix === audioNorm || optPrefix.includes(audioNorm) || audioNorm.includes(optPrefix))) {
      return paren;
    }
  }
  return '';
}

function normalizeTypedAnswer(str) {
  return (str || '')
    .toLowerCase()
    .replace(/[.,!?।|'"()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatPromptByPhonetics(prompt, showTransliteration, q) {
  if (!prompt) return prompt;
  let out = prompt;
  if (q?.type === 'sentence-builder') {
    out = out.replace(/^(Build|Translate)\s*:\s*/i, '');
  }
  if (showTransliteration) return out.trim();
  out = out
    .replace(/(['"][^'"]*[\u0900-\u0D7F][^'"]*['"])\s*\([A-Za-z0-9\s,'’"?!.-]+\)/g, '$1')
    .replace(/([\u0900-\u0D7F]+)\s*\([A-Za-z0-9\s,'’"?!.-]+\)/g, '$1');
  if (q?.type === 'sentence-builder') {
    out = out.replace(/\s*\(([A-Za-z][A-Za-z\s,'’"?!.-]+)\)/g, (full, inner) => {
      if (/\b(tense|plural|singular|formal|informal|polite|casual|feminine|masculine|person|literal)\b/i.test(inner)) {
        return full;
      }
      return '';
    });
  }
  return out.replace(/\s+([:?!.,])/g, '$1').replace(/\s{2,}/g, ' ').trim();
}

function phoneticNormalize(str) {
  return normalizeTypedAnswer(str)
    .replace(/aa/g, 'a')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/w/g, 'v')
    .replace(/f/g, 'ph')
    .replace(/([a-z])\1+/g, '$1')
    .replace(/[mn]\b/g, 'n');
}

function deterministicShuffle(items, seedNumber = 1) {
  const arr = [...items];
  let seed = Math.abs(seedNumber) + 17;
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 9301 + 49297) % 233280;
    const j = Math.floor((seed / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.length > 1 && arr.every((el, idx) => el === items[idx])) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

function formatDuration(sec) {
  const s = Math.max(1, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function getExerciseHeading(q) {
  if (!q) return '';
  switch (q.type) {
    case 'match-pairs':
      return 'Tap the matching pairs';
    case 'fill-blank':
      return 'Fill in the blank';
    case 'sentence-builder':
      return 'Translate this sentence';
    case 'listening':
      return 'Tap what you hear';
    default:
      return 'Select the correct meaning';
  }
}

export default function LessonModal({
  isOpen,
  lesson,
  _unit,
  selectedLanguage,
  hearts,
  onDeductHeart,
  onCompleteLesson,
  onClose,
  showTransliteration,
  equippedOutfit = 'default',
  theme = 'light',
  animationsEnabled = true,
  motivationalEnabled = true,
  listeningEnabled = true,
  gems = 0,
  completedLessonsCount = 0,
  dailyStats = { xp: 0, lessons: 0, comboXp: 0 },
  dailyGoalXP = 20,
  onRefillHearts,
  onOpenShop,
  onPracticeHeart
}) {
  const isDark = theme === 'dark';
  const [questionsList, setQuestionsList] = useState(lesson?.questions || []);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isReviewStage, setIsReviewStage] = useState(false);

  // Interaction states
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedSentenceWords, setSelectedSentenceWords] = useState([]);
  const [useTypingMode, setUseTypingMode] = useState(false);
  const [typedSentence, setTypedSentence] = useState('');
  const [matchedPairs, setMatchedPairs] = useState([]);
  const [selectedPairLeft, setSelectedPairLeft] = useState(null);
  const [selectedPairRight, setSelectedPairRight] = useState(null);
  const [pairError, setPairError] = useState(false);

  // Status & Feedback
  const [status, setStatus] = useState(hearts <= 0 ? 'failed' : 'idle');
  const [_correctCount, setCorrectCount] = useState(0);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [voiceFallbackNotice, setVoiceFallbackNotice] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [showExplainAnswer, setShowExplainAnswer] = useState(false);
  const [activeHintIdx, setActiveHintIdx] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(45);
  const [completionStep, setCompletionStep] = useState(1); // 1: High scorer, 2: Course score, 3: +1 Quest Point
  const [preCompletionScore, setPreCompletionScore] = useState(completedLessonsCount);
  const lessonStartRef = useRef(0);

  // Reset or initialize question queue on lesson change (honors Listening exercises preference)
  useEffect(() => {
    if (lesson?.questions) {
      const filtered = listeningEnabled
        ? [...lesson.questions]
        : lesson.questions.filter(q => q.type !== 'listening');
      setQuestionsList(filtered.length > 0 ? filtered : [...lesson.questions]);
      setCurrentIdx(0);
      setIsReviewStage(false);
      setCompletionStep(1);
      setPreCompletionScore(Math.max(1, completedLessonsCount || 0));
      lessonStartRef.current = Date.now();
      resetQuestionState();
      if (hearts <= 0) {
        setStatus('failed');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson, isOpen, listeningEnabled]);

  const baseQuestionsCount = lesson?.questions?.length || 1;
  const currentQ = questionsList[currentIdx];
  const progressPercent = questionsList.length > 0 ? ((currentIdx) / questionsList.length) * 100 : 0;

  // Determine whether showing audioText visually would spoil the answer before submission
  const isSpoilerAudioText = useMemo(() => {
    if (!currentQ?.audioText) return false;
    if (currentQ.type === 'listening' || currentQ.type === 'sentence-builder') return true;
    if (currentQ.type === 'multiple-choice' || currentQ.type === 'fill-blank') {
      const correctOpt = currentQ.options?.find(o => o.correct)?.text || '';
      const normAudio = currentQ.audioText.trim().toLowerCase();
      const normCorrect = (correctOpt.includes('(') ? correctOpt.split('(')[0] : correctOpt).trim().toLowerCase();
      if (normCorrect && (normCorrect === normAudio || normCorrect.includes(normAudio) || normAudio.includes(normCorrect))) {
        return true;
      }
    }
    return false;
  }, [currentQ]);

  const hideAudioSpoiler = isSpoilerAudioText && status === 'idle';

  const shuffledRightPairs = useMemo(() => {
    if (!currentQ?.pairs) return [];
    const seed = currentIdx * 31 + (lesson?.id?.length || 5) * 13 + currentQ.pairs.length * 7;
    return deterministicShuffle(currentQ.pairs, seed);
  }, [currentQ, currentIdx, lesson?.id]);

  // Build interactive word hints for speech bubble tokens (Duolingo dotted-underline tooltip match)
  const promptTokens = useMemo(() => {
    if (!currentQ?.prompt) return [];
    const displayPrompt = formatPromptByPhonetics(currentQ.prompt, showTransliteration, currentQ);
    const hintLookup = {};
    if (currentQ.wordHints && typeof currentQ.wordHints === 'object') {
      Object.entries(currentQ.wordHints).forEach(([k, v]) => {
        hintLookup[k.toLowerCase()] = v;
      });
    }
    if (currentQ.explanation) {
      const pairRegex = /["']?([A-Za-z\u0900-\u0D7F]+)["']?\s*=\s*([^,;."']+)/g;
      let m;
      while ((m = pairRegex.exec(currentQ.explanation)) !== null) {
        const key = m[1].trim().toLowerCase();
        const val = m[2].trim();
        if (key && val) {
          hintLookup[key] = val;
        }
      }
    }
    return displayPrompt.split(/(\s+)/).map((tok) => {
      const clean = tok.replace(/[.,!?'"()]/g, '').toLowerCase();
      const hasIndic = /[\u0900-\u0D7F]/.test(tok);
      const hint = hintLookup[clean] || (hasIndic && showTransliteration ? transliterateIndic(tok.replace(/[.,!?'"()]/g, '')) : null);
      return { text: tok, hint };
    });
  }, [currentQ, showTransliteration]);

  // Lock background page scroll while lesson modal is open (eliminates stray desktop scrollbar)
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, [isOpen]);

  // Track live TTS playback state for visual button feedback
  useEffect(() => sounds.onSpeakingChange(setIsSpeaking), []);

  // Auto-speak audio when appropriate
  useEffect(() => {
    if (isOpen && currentQ?.audioText && (currentQ.type === 'listening' || !isSpoilerAudioText)) {
      const res = sounds.speak(currentQ.audioText, selectedLanguage?.code, 0.9, getFallbackRoman(currentQ));
      setVoiceFallbackNotice(Boolean(res && res.ok && !res.hasVoice));
    } else {
      setVoiceFallbackNotice(false);
    }
    return () => {
      sounds.stop();
    };
  }, [isOpen, currentIdx, currentQ, isSpoilerAudioText, selectedLanguage?.code]);

  // Clean state when moving to next question
  const resetQuestionState = () => {
    setSelectedOption(null);
    setSelectedSentenceWords([]);
    setTypedSentence('');
    setUseTypingMode(false);
    setMatchedPairs([]);
    setSelectedPairLeft(null);
    setSelectedPairRight(null);
    setPairError(false);
    setShowExplainAnswer(false);
    setActiveHintIdx(null);
    setStatus('idle');
  };

  // Check answers
  const handleCheckAnswer = useCallback(() => {
    if (!currentQ || status !== 'idle') return;
    let isCorrect = false;

    if (currentQ.type === 'multiple-choice' || currentQ.type === 'listening' || currentQ.type === 'fill-blank') {
      if (selectedOption?.correct) {
        isCorrect = true;
      }
    } else if (currentQ.type === 'sentence-builder') {
      if (useTypingMode) {
        const typedNorm = normalizeTypedAnswer(typedSentence);
        const typedPhon = phoneticNormalize(typedSentence);
        const parentheticalRoman = currentQ.prompt?.match(/\(([^)]+)\)/)?.[1] || '';
        const candidates = [
          normalizeTypedAnswer(currentQ.targetSentence),
          normalizeTypedAnswer(currentQ.targetRoman),
          normalizeTypedAnswer((currentQ.correctSequence || []).join(' ')),
          normalizeTypedAnswer(parentheticalRoman)
        ].filter(Boolean);
        const phonCandidates = [
          phoneticNormalize(currentQ.targetRoman),
          phoneticNormalize(transliterateIndic(currentQ.targetSentence)),
          phoneticNormalize(transliterateIndic((currentQ.correctSequence || []).join(' '))),
          phoneticNormalize(parentheticalRoman)
        ].filter(Boolean);
        if ((typedNorm && candidates.includes(typedNorm)) || (typedPhon && phonCandidates.includes(typedPhon))) {
          isCorrect = true;
        }
      } else {
        const built = selectedSentenceWords.join(' ').trim();
        const target = currentQ.correctSequence.join(' ').trim();
        if (built === target) {
          isCorrect = true;
        }
      }
    } else if (currentQ.type === 'match-pairs') {
      if (matchedPairs.length === currentQ.pairs.length) {
        isCorrect = true;
      }
    }

    if (isCorrect) {
      sounds.playCorrect();
      if (currentQ.audioText && isSpoilerAudioText) {
        setTimeout(() => sounds.speak(currentQ.audioText, selectedLanguage?.code, 0.9, getFallbackRoman(currentQ)), 220);
      }
      setStatus('correct');
      setCorrectCount(prev => prev + 1);
      setCombo(prev => {
        const next = prev + 1;
        setMaxCombo(m => Math.max(m, next));
        return next;
      });
    } else {
      sounds.playWrong();
      setStatus('wrong');
      setCombo(0);
      onDeductHeart();
      setQuestionsList(prev => [...prev, { ...currentQ, isReview: true }]);

      // Record mistake into Spaced Repetition (SM-2) Mistake Dojo
      try {
        const raw = localStorage.getItem('bhasha_srs_mistakes');
        const list = raw ? JSON.parse(raw) : [];
        const itemKey = currentQ.audioText || currentQ.prompt;
        if (!list.some(item => item.key === itemKey)) {
          const correctAns = currentQ.options?.find(o => o.correct)?.text || currentQ.targetSentence || currentQ.audioText || currentQ.prompt;
          list.push({
            id: 'srs_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            key: itemKey,
            prompt: currentQ.prompt,
            answer: correctAns,
            nativeWord: currentQ.audioText || (correctAns.includes('(') ? correctAns.split('(')[0].trim() : correctAns),
            roman: currentQ.targetRoman || (correctAns.includes('(') ? correctAns.split('(')[1].replace(')', '').trim() : ''),
            meaning: currentQ.explanation || currentQ.prompt,
            originalOptions: Array.isArray(currentQ.options) ? currentQ.options.map(o => o.text).filter(Boolean) : undefined,
            langId: selectedLanguage?.id || 'tamil',
            langCode: selectedLanguage?.code || 'ta-IN',
            easeFactor: 2.5,
            interval: 1,
            reps: 0,
            dueDate: Date.now()
          });
          localStorage.setItem('bhasha_srs_mistakes', JSON.stringify(list));
        }
      } catch {}
    }
  }, [currentQ, status, selectedOption, selectedSentenceWords, useTypingMode, typedSentence, matchedPairs, isSpoilerAudioText, onDeductHeart, selectedLanguage]);

  const comboBonusXP = maxCombo >= 2 ? Math.min(15, maxCombo * 3) : 0;
  const isFlawlessRun = questionsList.length === baseQuestionsCount;
  const totalLessonEarnedXP = (lesson?.xp || 20) + (isFlawlessRun ? 5 : 0) + comboBonusXP;
  const accuracyPct = Math.round((baseQuestionsCount / Math.max(1, questionsList.length)) * 100);

  // Move to next question or complete lesson
  const handleContinue = useCallback(() => {
    if (hearts <= 0) {
      setStatus('failed');
      return;
    }
    sounds.playPop();
    if (currentIdx + 1 < questionsList.length) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      if (nextIdx >= baseQuestionsCount) {
        setIsReviewStage(true);
      }
      resetQuestionState();
    } else {
      sounds.playFanfare();
      if (animationsEnabled) {
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
      const elapsed = lessonStartRef.current ? Math.round((Date.now() - lessonStartRef.current) / 1000) : 45;
      setElapsedSeconds(Math.max(5, elapsed));
      setStatus('completed');
      const isFlawless = questionsList.length === baseQuestionsCount;
      if (isFlawless) {
        const prev = Number(localStorage.getItem('bhasha_flawless') || 0);
        localStorage.setItem('bhasha_flawless', prev + 1);
      }
      onCompleteLesson(lesson.id, totalLessonEarnedXP, isFlawless, comboBonusXP);
    }
  }, [hearts, currentIdx, questionsList.length, baseQuestionsCount, lesson, onCompleteLesson, totalLessonEarnedXP, comboBonusXP, animationsEnabled]);

  // Keyboard Shortcuts: 1-9 for choices, Enter for Check / Continue
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (e.key === 'Escape') {
        e.preventDefault();
        setShowQuitConfirm(prev => !prev);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (showQuitConfirm) {
          setShowQuitConfirm(false);
          return;
        }
        if (status === 'idle') {
          if (
            (currentQ?.type === 'multiple-choice' || currentQ?.type === 'listening' || currentQ?.type === 'fill-blank') && selectedOption
          ) {
            handleCheckAnswer();
          } else if (currentQ?.type === 'sentence-builder' && (useTypingMode ? typedSentence.trim().length > 0 : selectedSentenceWords.length > 0)) {
            handleCheckAnswer();
          } else if (currentQ?.type === 'match-pairs' && matchedPairs.length === currentQ.pairs.length) {
            handleCheckAnswer();
          }
        } else if (status === 'correct' || status === 'wrong') {
          handleContinue();
        } else if (status === 'completed') {
          if (completionStep < 3) {
            sounds.playPop();
            setCompletionStep(prev => prev + 1);
          } else {
            onClose();
          }
        }
      } else if (tag !== 'input' && tag !== 'textarea' && status === 'idle' && (currentQ?.type === 'multiple-choice' || currentQ?.type === 'listening' || currentQ?.type === 'fill-blank')) {
        const num = parseInt(e.key, 10);
        if (!isNaN(num) && num >= 1 && num <= (currentQ.options?.length || 0)) {
          e.preventDefault();
          sounds.playPop();
          setSelectedOption(currentQ.options[num - 1]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, status, completionStep, onClose, currentQ, selectedOption, selectedSentenceWords, useTypingMode, typedSentence, matchedPairs, showQuitConfirm, handleCheckAnswer, handleContinue]);

  if (!isOpen || !lesson) return null;

  // Handle Match Pairs tap
  const handlePairClick = (side, item) => {
    if (pairError || status !== 'idle') return;
    sounds.playPop();
    if (side === 'left') {
      if (matchedPairs.includes(item.left)) return;
      setSelectedPairLeft(item);
      if (selectedPairRight) {
        verifyPairMatch(item, selectedPairRight);
      }
    } else {
      const alreadyMatched = matchedPairs.some(
        key => currentQ.pairs.find(p => p.left === key)?.right === item.right
      );
      if (alreadyMatched) return;
      setSelectedPairRight(item);
      if (selectedPairLeft) {
        verifyPairMatch(selectedPairLeft, item);
      }
    }
  };

  const verifyPairMatch = (leftItem, rightItem) => {
    const isMatching = currentQ.pairs.some(
      p => p.left === leftItem.left && p.right === rightItem.right
    );

    if (isMatching) {
      const nextMatched = [...matchedPairs, leftItem.left];
      setMatchedPairs(nextMatched);
      setSelectedPairLeft(null);
      setSelectedPairRight(null);
      sounds.playPop();

      if (nextMatched.length === currentQ.pairs.length) {
        sounds.playCorrect();
        setStatus('correct');
        setCorrectCount(prev => prev + 1);
        setCombo(prev => {
          const next = prev + 1;
          setMaxCombo(m => Math.max(m, next));
          return next;
        });
      }
    } else {
      sounds.playWrong();
      setCombo(0);
      setPairError(true);
      setTimeout(() => {
        setSelectedPairLeft(null);
        setSelectedPairRight(null);
        setPairError(false);
      }, 480);
    }
  };

  const isCheckDisabled = () => {
    if (status !== 'idle') return true;
    if (currentQ?.type === 'multiple-choice' || currentQ?.type === 'listening' || currentQ?.type === 'fill-blank') {
      return !selectedOption;
    }
    if (currentQ?.type === 'sentence-builder') {
      return useTypingMode ? !typedSentence.trim() : selectedSentenceWords.length === 0;
    }
    if (currentQ?.type === 'match-pairs') {
      return matchedPairs.length !== currentQ.pairs.length;
    }
    return true;
  };

  const modalOverlay = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lesson?.title || 'Lesson'}
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden animate-in fade-in duration-200 select-none ${
        isDark ? 'bg-[#131f24] text-white' : 'bg-white text-slate-800'
      }`}
    >
      {/* Top Header Bar (Duolingo Clean Bar + Gloss Progress + Borderless Heart) */}
      <div className="shrink-0 max-w-3xl mx-auto w-full px-4 sm:px-8 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2">
        {motivationalEnabled && combo >= 2 && status !== 'completed' && status !== 'failed' && (
          <div className="text-center text-[11px] font-black uppercase tracking-wider text-[#58cc02] mb-0.5 animate-in fade-in">
            COMBO x{combo}
          </div>
        )}
        <div className="flex items-center justify-between gap-3 sm:gap-4">
          <button
            onClick={() => {
              sounds.playPop();
              setShowQuitConfirm(true);
            }}
            aria-label="Quit lesson"
            className={`p-1.5 rounded-xl transition cursor-pointer ${
              isDark ? 'text-slate-400 hover:text-white hover:bg-[#18262d]' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
            }`}
            title="Quit Lesson"
          >
            <X className="w-6 h-6 stroke-[3]" />
          </button>

          {/* Duolingo Progress Bar with Gloss Sheen */}
          <div className={`flex-1 h-4 rounded-full overflow-hidden relative ${
            isDark ? 'bg-[#2b3e48]' : 'bg-slate-200'
          }`}>
            <div
              className="bg-[#58cc02] h-full rounded-full transition-all duration-300 relative min-w-[16px]"
              style={{ width: `${status === 'completed' ? 100 : Math.max(6, progressPercent)}%` }}
            >
              <div className="absolute top-1 right-2 left-2 h-1 bg-white/35 rounded-full" />
            </div>
          </div>

          {/* Borderless Hearts Indicator */}
          <div className="flex items-center gap-1.5 font-black text-[#ff4b4b] px-1 shrink-0">
            <Heart className="w-5 h-5 fill-[#ff4b4b] text-[#ff4b4b]" />
            <span className="text-sm font-black">{hearts}</span>
          </div>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-8 py-4 sm:py-6 flex flex-col justify-between sm:justify-center overflow-y-auto no-scrollbar overscroll-contain">

        {/* COMPLETED 3-BEAT CELEBRATION SEQUENCE (Exact Duolingo Match: frame_310s -> frame_314s -> frame_318s) */}
        {status === 'completed' && completionStep === 1 && (
          <div className="text-center space-y-6 py-4 my-auto animate-in zoom-in-95 duration-300 max-w-lg mx-auto w-full">
            <div className="flex justify-center">
              <Mascot mood="cheering" size={145} outfit={equippedOutfit} />
            </div>

            <div>
              <h2 className="text-3xl sm:text-4xl font-black text-[#ffc800] tracking-tight">
                High scorer!
              </h2>
              <p className={`text-sm font-bold mt-1.5 max-w-xs mx-auto ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                It's not about getting the most XP, but if it was...
              </p>
            </div>

            {/* Duolingo 3-Card Metric Row (TOTAL XP | GOOD/AMAZING | SPEEDY) */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5 w-full">
              {/* Card 1: TOTAL XP */}
              <div className={`rounded-2xl border-2 border-[#ffc800] overflow-hidden shadow-md flex flex-col ${
                isDark ? 'bg-[#131f24]' : 'bg-white'
              }`}>
                <div className="bg-[#ffc800] py-1 px-2 text-center">
                  <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-[#4a2e00]">
                    TOTAL XP
                  </p>
                </div>
                <div className="py-3.5 px-2 flex items-center justify-center gap-1.5">
                  <span className="text-lg sm:text-xl text-[#ffc800]">⚡</span>
                  <span className="text-xl sm:text-2xl font-black text-[#ffc800]">
                    {totalLessonEarnedXP}
                  </span>
                </div>
              </div>

              {/* Card 2: ACCURACY */}
              <div className={`rounded-2xl border-2 border-[#58cc02] overflow-hidden shadow-md flex flex-col ${
                isDark ? 'bg-[#131f24]' : 'bg-white'
              }`}>
                <div className="bg-[#58cc02] py-1 px-2 text-center">
                  <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-white">
                    {accuracyPct >= 90 ? 'AMAZING' : 'GOOD'}
                  </p>
                </div>
                <div className="py-3.5 px-2 flex items-center justify-center gap-1.5">
                  <Target className="w-5 h-5 text-[#58cc02] shrink-0" />
                  <span className="text-xl sm:text-2xl font-black text-[#58cc02]">
                    {accuracyPct}%
                  </span>
                </div>
              </div>

              {/* Card 3: TIME SPENT */}
              <div className={`rounded-2xl border-2 border-[#1cb0f6] overflow-hidden shadow-md flex flex-col ${
                isDark ? 'bg-[#131f24]' : 'bg-white'
              }`}>
                <div className="bg-[#1cb0f6] py-1 px-2 text-center">
                  <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-white">
                    SPEEDY
                  </p>
                </div>
                <div className="py-3.5 px-2 flex items-center justify-center gap-1.5">
                  <Timer className="w-5 h-5 text-[#1cb0f6] shrink-0" />
                  <span className="text-xl sm:text-2xl font-black text-[#1cb0f6]">
                    {formatDuration(elapsedSeconds)}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Actions: Square Share Button + Cyan Chunky CLAIM XP Button */}
            <div className="flex items-center gap-3 pt-4 w-full">
              <button
                onClick={() => {
                  sounds.playPop();
                  if (navigator.share) {
                    navigator.share({
                      title: 'IndoLingo Achievement',
                      text: `I just earned +${totalLessonEarnedXP} XP in ${selectedLanguage.name} on IndoLingo!`,
                      url: window.location.origin
                    }).catch(() => {});
                  } else if (navigator?.clipboard?.writeText) {
                    navigator.clipboard.writeText(`I just earned +${totalLessonEarnedXP} XP in ${selectedLanguage.name} on IndoLingo!`);
                    setCopiedShare(true);
                    setTimeout(() => setCopiedShare(false), 2000);
                  }
                }}
                aria-label="Share Lesson Achievement"
                className={`w-14 h-14 rounded-2xl border-2 border-b-4 flex items-center justify-center shrink-0 transition active:translate-y-0.5 cursor-pointer ${
                  isDark
                    ? 'bg-[#18262d] hover:bg-[#20333d] border-[#2b3e48] text-[#1cb0f6]'
                    : 'bg-white hover:bg-slate-50 border-slate-200 text-[#1cb0f6]'
                }`}
                title={copiedShare ? 'Copied!' : 'Share Lesson Achievement'}
              >
                {copiedShare ? <Check className="w-6 h-6 text-[#58cc02] stroke-[3]" /> : <Share2 className="w-6 h-6 stroke-[2.5]" />}
              </button>

              <button
                onClick={() => {
                  sounds.playPop();
                  setCompletionStep(2);
                }}
                className="flex-1 py-4 px-6 rounded-2xl bg-[#1cb0f6] hover:bg-[#1899d6] text-white font-black text-base uppercase tracking-wider shadow-[0_4px_0_#127aa8] active:translate-y-1 active:shadow-none transition cursor-pointer flex items-center justify-center gap-2"
              >
                <span>CLAIM XP</span>
              </button>
            </div>
          </div>
        )}

        {/* BEAT 2: COURSE SCORE PROGRESS (frame_314s match) */}
        {status === 'completed' && completionStep === 2 && (() => {
          const courseTotal = selectedLanguage?.units?.reduce((acc, u) => acc + (u.lessons?.length || 0), 0) || 24;
          const levelNow = Math.max(1, completedLessonsCount || preCompletionScore || 1);
          const pct = Math.min(100, Math.max(18, Math.round((levelNow / Math.max(1, courseTotal)) * 100)));
          return (
            <div className="text-center space-y-6 py-4 my-auto animate-in fade-in zoom-in-95 duration-300 max-w-md mx-auto w-full">
              <div className="flex justify-center">
                <Mascot mood="happy" size={140} outfit={equippedOutfit} />
              </div>

              <div className="flex items-center justify-center gap-4">
                <CourseFlagIcon language={selectedLanguage} className="w-16 h-11 rounded-xl shadow-md" emojiClassName="text-5xl leading-none" />
                <span className="text-5xl sm:text-6xl font-black tracking-tight tabular-nums">
                  {levelNow}
                </span>
              </div>

              <div className="space-y-3 px-2">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-black text-slate-400 tabular-nums">{levelNow}</span>
                  <div className={`flex-1 h-4 rounded-full overflow-hidden relative ${isDark ? 'bg-[#2b3e48]' : 'bg-slate-200'}`}>
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#58cc02] to-[#78e02a] transition-all duration-700 relative flex items-center justify-end pr-1"
                      style={{ width: `${pct}%` }}
                    >
                      <span className="w-2 h-2 rounded-full bg-white shadow-[0_0_8px_#ffffff]" />
                    </div>
                  </div>
                  <span className="text-sm font-black text-slate-400 tabular-nums">{courseTotal}</span>
                </div>
                <p className={`text-sm font-bold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {isFlawlessRun
                    ? `Flawless finish! Keep roaring in ${selectedLanguage?.name || 'your course'}!`
                    : `You're building real momentum in ${selectedLanguage?.name || 'your course'}!`}
                </p>
              </div>

              <div className="flex items-center gap-3 pt-4 w-full">
                <button
                  onClick={() => {
                    sounds.playPop();
                    if (navigator.share) {
                      navigator.share({
                        title: 'IndoLingo Progress',
                        text: `I reached level ${levelNow} in ${selectedLanguage.name} on IndoLingo!`,
                        url: window.location.origin
                      }).catch(() => {});
                    } else if (navigator?.clipboard?.writeText) {
                      navigator.clipboard.writeText(`I reached level ${levelNow} in ${selectedLanguage.name} on IndoLingo!`);
                      setCopiedShare(true);
                      setTimeout(() => setCopiedShare(false), 2000);
                    }
                  }}
                  aria-label="Share Course Progress"
                  className={`w-14 h-14 rounded-2xl border-2 border-b-4 flex items-center justify-center shrink-0 transition active:translate-y-0.5 cursor-pointer ${
                    isDark
                      ? 'bg-[#18262d] hover:bg-[#20333d] border-[#2b3e48] text-[#1cb0f6]'
                      : 'bg-white hover:bg-slate-50 border-slate-200 text-[#1cb0f6]'
                  }`}
                >
                  {copiedShare ? <Check className="w-6 h-6 text-[#58cc02] stroke-[3]" /> : <Share2 className="w-6 h-6 stroke-[2.5]" />}
                </button>
                <button
                  onClick={() => {
                    sounds.playPop();
                    setCompletionStep(3);
                  }}
                  className="flex-1 py-4 px-6 rounded-2xl bg-[#1cb0f6] hover:bg-[#1899d6] text-white font-black text-base uppercase tracking-wider shadow-[0_4px_0_#127aa8] active:translate-y-1 active:shadow-none transition cursor-pointer"
                >
                  CONTINUE
                </button>
              </div>
            </div>
          );
        })()}

        {/* BEAT 3: +1 QUEST POINT! (frame_318s match) */}
        {status === 'completed' && completionStep === 3 && (() => {
          const xpCur = Math.min(dailyGoalXP, dailyStats?.xp || 0);
          const lesCur = Math.min(2, dailyStats?.lessons || 0);
          const cmbCur = Math.min(15, dailyStats?.comboXp || 0);
          const doneDaily = (xpCur >= dailyGoalXP ? 1 : 0) + (lesCur >= 2 ? 1 : 0) + (cmbCur >= 15 ? 1 : 0);
          const monthPts = Math.min(25, Math.max(1, completedLessonsCount + doneDaily));
          const monthName = new Date().toLocaleString('en-US', { month: 'long' });
          const rows = [
            { label: `Earn ${dailyGoalXP} XP`, cur: xpCur, tgt: dailyGoalXP, body: '#b45309', lid: '#d97706' },
            { label: 'Complete 2 lessons', cur: lesCur, tgt: 2, body: '#0284c7', lid: '#38bdf8' },
            { label: 'Earn 15 Combo XP', cur: cmbCur, tgt: 15, body: '#dc2626', lid: '#f59e0b' }
          ];
          return (
            <div className="space-y-5 py-4 my-auto animate-in fade-in zoom-in-95 duration-300 max-w-md mx-auto w-full">
              <h2 className="text-2xl sm:text-3xl font-black text-center text-[#d946ef] tracking-tight">
                +1 Quest Point!
              </h2>

              <div className={`rounded-2xl border-2 divide-y overflow-hidden ${
                isDark ? 'bg-[#18262d] border-[#2b3e48] divide-[#202f36]' : 'bg-white border-slate-200 divide-slate-100'
              }`}>
                {rows.map((r) => {
                  const pct = Math.min(100, Math.round((r.cur / Math.max(1, r.tgt)) * 100));
                  return (
                    <div key={r.label} className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div className="flex-1 min-w-0 space-y-2">
                        <p className="text-sm font-black truncate">{r.label}</p>
                        <div className={`relative h-5 rounded-full overflow-hidden flex items-center justify-center ${
                          isDark ? 'bg-[#2b3e48]' : 'bg-slate-200'
                        }`}>
                          {pct > 0 && (
                            <div
                              className="absolute left-0 top-0 bottom-0 rounded-full bg-[#e040fb] transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          )}
                          <span className={`relative z-10 text-[11px] font-black ${
                            pct > 45 || isDark ? 'text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]' : 'text-slate-600'
                          }`}>
                            {r.cur} / {r.tgt}
                          </span>
                        </div>
                      </div>
                      <svg viewBox="0 0 48 48" className={`w-10 h-10 shrink-0 ${r.cur >= r.tgt ? 'animate-bounce' : 'opacity-85'}`}>
                        <rect x="6" y="18" width="36" height="22" rx="4" fill={r.body} />
                        <path d="M4 19 C4 10 44 10 44 19 Z" fill={r.lid} />
                        <rect x="13" y="13" width="4" height="27" fill="#fef08a" />
                        <rect x="31" y="13" width="4" height="27" fill="#fef08a" />
                        <rect x="20" y="17" width="8" height="8" rx="2" fill="#fef08a" />
                      </svg>
                    </div>
                  );
                })}
              </div>

              <div className={`rounded-2xl border-2 px-4 py-3.5 flex items-center justify-between gap-3 ${
                isDark ? 'bg-[#18262d] border-[#2b3e48]' : 'bg-white border-slate-200'
              }`}>
                <div>
                  <p className="text-base font-black">{monthName} Quest</p>
                  <p className="text-sm font-black text-[#e040fb] tabular-nums">{monthPts} / 25</p>
                </div>
                <div className={`w-14 h-14 rounded-full border-2 border-[#e040fb] flex items-center justify-center overflow-hidden shrink-0 ${
                  isDark ? 'bg-[#2a173b]' : 'bg-purple-50'
                }`}>
                  <Mascot mood="cheering" size={44} outfit={equippedOutfit} />
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-4 px-6 rounded-2xl bg-[#1cb0f6] hover:bg-[#1899d6] text-white font-black text-base uppercase tracking-wider shadow-[0_4px_0_#127aa8] active:translate-y-1 active:shadow-none transition cursor-pointer"
              >
                CONTINUE
              </button>
            </div>
          );
        })()}

        {/* FAILED / OUT OF HEARTS SCREEN */}
        {status === 'failed' && (
          <div className="text-center space-y-6 py-8 my-auto animate-in zoom-in-95 duration-300">
            <div className="flex justify-center">
              <Mascot mood="sad" size={135} outfit={equippedOutfit} />
            </div>
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[#ff4b4b] bg-[#ff4b4b]/15 px-3 py-1 rounded-full">
                Out of Hearts!
              </span>
              <h2 className="text-3xl font-black text-slate-800 dark:text-white mt-3">
                Don't Give Up! कोई बात नहीं!
              </h2>
              <p className="text-sm font-bold text-slate-500 dark:text-slate-400 mt-1">
                Practice to regain a heart for free, or refill all hearts with Gems!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              {onPracticeHeart && (
                <button
                  onClick={() => {
                    onPracticeHeart();
                    if (currentIdx + 1 < questionsList.length) {
                      setCurrentIdx(prev => prev + 1);
                    }
                    resetQuestionState();
                    setStatus('idle');
                  }}
                  className="flex-1 py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider btn-duo-green text-white cursor-pointer shadow-md flex items-center justify-center gap-1.5"
                >
                  <Heart className="w-4 h-4 fill-white text-white" /> PRACTICE (+1 ❤️ FREE)
                </button>
              )}

              {gems >= 20 && onRefillHearts ? (
                <button
                  onClick={() => {
                    onRefillHearts();
                    if (currentIdx + 1 < questionsList.length) {
                      setCurrentIdx(prev => prev + 1);
                    }
                    resetQuestionState();
                    setStatus('idle');
                  }}
                  className="flex-1 py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider btn-duo-blue text-white cursor-pointer shadow-md"
                >
                  REFILL ALL (20 💎)
                </button>
              ) : onOpenShop ? (
                <button
                  onClick={() => {
                    onClose();
                    onOpenShop();
                  }}
                  className="flex-1 py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider btn-duo-purple text-white cursor-pointer"
                >
                  VISIT SHOP 🛒
                </button>
              ) : null}

              <button
                onClick={onClose}
                className="flex-1 py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider border-2 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                BACK TO PATH
              </button>
            </div>
          </div>
        )}

        {/* ACTIVE QUESTION CONTAINER */}
        {status !== 'completed' && status !== 'failed' && currentQ && (
          <div className="space-y-5 sm:space-y-6 my-auto">
            {/* Previous Mistake Orange Tag (frame_291s match) */}
            {(isReviewStage || currentQ.isReview) && (
              <div className="flex items-center gap-2 text-[#ff9600] text-xs font-black uppercase tracking-wider animate-in fade-in">
                <span className="w-5 h-5 rounded-full bg-[#ff9600] text-white inline-flex items-center justify-center text-[11px]">🔁</span>
                <span>PREVIOUS MISTAKE</span>
              </div>
            )}

            {/* Clean Duolingo Exercise Heading */}
            <h3 className="text-xl sm:text-2xl font-black leading-snug tracking-tight">
              {getExerciseHeading(currentQ)}
            </h3>

            {/* Character + Speech Bubble Prompt (Visible on BOTH Mobile & Desktop for non-pair exercises) */}
            {currentQ.type !== 'match-pairs' && (
              currentQ.type === 'listening' ? (
                <div className="flex flex-col items-center justify-center py-3 gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        const prev = Number(localStorage.getItem('bhasha_audio_count') || 0);
                        localStorage.setItem('bhasha_audio_count', prev + 1);
                        const res = sounds.speak(currentQ.audioText, selectedLanguage?.code, 0.9, getFallbackRoman(currentQ));
                        setVoiceFallbackNotice(Boolean(res && res.ok && !res.hasVoice));
                      }}
                      aria-label="Listen (Native Speed)"
                      className={`w-20 h-20 md:w-[100px] md:h-[100px] rounded-3xl btn-duo-blue text-white flex items-center justify-center cursor-pointer shadow-lg transition-transform ${
                        isSpeaking ? 'scale-105 ring-4 ring-[#1cb0f6]/40' : ''
                      }`}
                      title="Listen (Native Speed)"
                    >
                      <Volume2 className={`w-9 h-9 md:w-11 md:h-11 ${isSpeaking ? 'animate-pulse' : ''}`} />
                    </button>
                    <button
                      onClick={() => {
                        const prev = Number(localStorage.getItem('bhasha_audio_count') || 0);
                        localStorage.setItem('bhasha_audio_count', prev + 1);
                        const res = sounds.speak(currentQ.audioText, selectedLanguage?.code, 0.6, getFallbackRoman(currentQ));
                        setVoiceFallbackNotice(Boolean(res && res.ok && !res.hasVoice));
                      }}
                      aria-label="Listen slower"
                      className={`w-14 h-14 md:w-[70px] md:h-[70px] rounded-2xl border-2 border-b-4 flex items-center justify-center transition cursor-pointer ${
                        isDark ? 'bg-[#18262d] border-[#2b3e48] hover:border-[#1cb0f6] text-[#1cb0f6]' : 'bg-white border-slate-200 hover:border-[#1cb0f6] text-[#1cb0f6]'
                      } ${isSpeaking ? 'border-[#1cb0f6]' : ''}`}
                      title="Listen Slower"
                    >
                      <Turtle className="w-6 h-6 md:w-7 md:h-7" />
                    </button>
                  </div>
                  <p className="text-sm font-bold text-slate-400">
                    {formatPromptByPhonetics(currentQ.prompt, showTransliteration, currentQ)}
                  </p>
                  {voiceFallbackNotice && (
                    <p className="text-[11px] font-bold text-amber-500 text-center">
                      Playing phonetic audio (no native {selectedLanguage?.name} voice on this device).
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="shrink-0">
                    <Mascot
                      mood={status === 'correct' ? 'cheering' : status === 'wrong' ? 'sad' : 'happy'}
                      size={78}
                      outfit={equippedOutfit}
                    />
                  </div>

                  {/* Duolingo Bordered Speech Bubble with Pointer Tail */}
                  <div className="relative flex-1 min-w-0">
                    <div className={`relative rounded-2xl border-2 px-4 py-3 sm:px-5 sm:py-3.5 ${
                      isDark ? 'bg-[#131f24] border-[#38464f]' : 'bg-white border-slate-200 shadow-xs'
                    }`}>
                      {/* Pointer triangle pointing left toward Sheru */}
                      <div className={`w-3 h-3 rotate-45 absolute -left-[7px] top-1/2 -translate-y-1/2 border-l-2 border-b-2 ${
                        isDark ? 'bg-[#131f24] border-[#38464f]' : 'bg-white border-slate-200'
                      }`} />

                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="text-base sm:text-lg font-bold leading-relaxed flex flex-wrap items-baseline">
                            {promptTokens.map((tok, tIdx) => {
                              if (!tok.hint) {
                                return <span key={tIdx} className="whitespace-pre-wrap">{tok.text}</span>;
                              }
                              const isHintOpen = activeHintIdx === tIdx;
                              return (
                                <span key={tIdx} className="relative inline-block">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      sounds.playPop();
                                      setActiveHintIdx(isHintOpen ? null : tIdx);
                                    }}
                                    className={`border-b-2 border-dotted cursor-pointer transition ${
                                      isHintOpen
                                        ? 'border-[#1cb0f6] text-[#1cb0f6]'
                                        : isDark ? 'border-slate-500 hover:border-[#1cb0f6]' : 'border-slate-400 hover:border-[#1cb0f6]'
                                    }`}
                                  >
                                    {tok.text}
                                  </button>
                                  {isHintOpen && (
                                    <span className={`absolute left-1/2 -translate-x-1/2 top-full mt-2 z-40 px-3 py-1.5 rounded-xl border-2 shadow-xl text-xs font-black whitespace-nowrap ${
                                      isDark ? 'bg-[#18262d] border-[#38464f] text-white' : 'bg-white border-slate-200 text-slate-900'
                                    }`}>
                                      {tok.hint}
                                    </span>
                                  )}
                                </span>
                              );
                            })}
                          </div>

                          {/* Native Script & Phonetics inside bubble (always show targetRoman guide on sentence-builder when phonetics ON) */}
                          {((currentQ.audioText && !hideAudioSpoiler) || (currentQ.type === 'sentence-builder' && currentQ.targetRoman && showTransliteration)) && (
                            <div className="pt-0.5 flex flex-wrap items-baseline gap-2">
                              {currentQ.audioText && !hideAudioSpoiler && (
                                <span className="text-sm font-black text-[#1cb0f6]">
                                  {currentQ.audioText}
                                </span>
                              )}
                              {currentQ.targetRoman && showTransliteration && (
                                <span className={`font-bold ${!hideAudioSpoiler ? 'text-xs text-slate-400' : 'text-sm text-[#1cb0f6]'}`}>
                                  {currentQ.targetRoman}
                                </span>
                              )}
                            </div>
                          )}

                          {voiceFallbackNotice && (
                            <p className="text-[10px] font-bold text-amber-500">
                              Playing phonetic audio (no native {selectedLanguage?.name} voice on this device).
                            </p>
                          )}
                        </div>

                        {/* Inline Audio + Slow Speed Controls */}
                        {currentQ.audioText && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                const prev = Number(localStorage.getItem('bhasha_audio_count') || 0);
                                localStorage.setItem('bhasha_audio_count', prev + 1);
                                const res = sounds.speak(currentQ.audioText, selectedLanguage?.code, 0.9, getFallbackRoman(currentQ));
                                setVoiceFallbackNotice(Boolean(res && res.ok && !res.hasVoice));
                              }}
                              aria-label="Listen (Native Speed)"
                              className={`p-2 rounded-xl transition cursor-pointer ${
                                isSpeaking
                                  ? 'bg-[#1cb0f6] text-white'
                                  : 'bg-[#1cb0f6]/15 text-[#1cb0f6] hover:bg-[#1cb0f6] hover:text-white'
                              }`}
                              title="Listen (Native Speed)"
                            >
                              <Volume2 className={`w-4 h-4 ${isSpeaking ? 'animate-pulse' : ''}`} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const prev = Number(localStorage.getItem('bhasha_audio_count') || 0);
                                localStorage.setItem('bhasha_audio_count', prev + 1);
                                const res = sounds.speak(currentQ.audioText, selectedLanguage?.code, 0.6, getFallbackRoman(currentQ));
                                setVoiceFallbackNotice(Boolean(res && res.ok && !res.hasVoice));
                              }}
                              aria-label="Listen slower"
                              className={`p-2 rounded-xl transition cursor-pointer ${
                                isDark ? 'bg-[#18262d] text-slate-400 hover:text-[#58cc02]' : 'bg-slate-100 text-slate-500 hover:text-[#58cc02]'
                              }`}
                              title="Listen Slower"
                            >
                              <Turtle className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            )}

            {/* 1. MULTIPLE CHOICE / LISTENING / FILL-BLANK */}
            {(currentQ.type === 'multiple-choice' || currentQ.type === 'listening' || currentQ.type === 'fill-blank') && (
              <div className="space-y-3 pt-1">
                {currentQ.options.map((opt, idx) => {
                  const isChosen = selectedOption === opt;
                  const isWrongChoice = isChosen && status === 'wrong';
                  const isCorrectChoice = (isChosen && status === 'correct') || (status === 'wrong' && opt.correct);
                  const isIdleSelected = isChosen && status === 'idle';

                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        if (status === 'idle') {
                          sounds.playPop();
                          setSelectedOption(opt);
                        }
                      }}
                      disabled={status !== 'idle'}
                      className={`relative overflow-hidden w-full p-4 rounded-2xl border-2 font-bold text-base transition-all flex items-center justify-between group cursor-pointer btn-duo-card ${
                        isWrongChoice
                          ? isDark
                            ? '!border-[#ff4b4b] !bg-[#ff4b4b]/15 text-[#ff6b6b] !border-b-[#ea2b2b]'
                            : '!border-[#ff4b4b] !bg-rose-50 text-rose-900 !border-b-[#ea2b2b]'
                          : isCorrectChoice
                          ? isDark
                            ? '!border-[#58cc02] !bg-[#58cc02]/15 text-[#78e02a] !border-b-[#46a302] duo-sheen-sweep'
                            : '!border-[#58cc02] !bg-emerald-50 text-emerald-900 !border-b-[#46a302] duo-sheen-sweep'
                          : isIdleSelected
                          ? isDark
                            ? '!border-[#1cb0f6] !bg-[#1cb0f6]/15 text-[#49c0f8] !border-b-[#1899d6]'
                            : '!border-[#1cb0f6] !bg-sky-50 text-sky-900 !border-b-[#1899d6]'
                          : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 w-full">
                        <span className={`hidden sm:flex w-7 h-7 rounded-xl items-center justify-center text-xs font-black border shrink-0 ${
                          isWrongChoice
                            ? 'bg-[#ff4b4b] text-white border-[#ff4b4b]'
                            : isCorrectChoice
                            ? 'bg-[#58cc02] text-white border-[#58cc02]'
                            : isIdleSelected
                            ? 'bg-[#1cb0f6] text-white border-[#1cb0f6]'
                            : isDark
                            ? 'bg-[#202f36] text-slate-400 border-[#2b3e48]'
                            : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}>
                          {idx + 1}
                        </span>
                        <span className="font-extrabold text-center sm:text-left flex-1 sm:flex-none">
                          {showTransliteration ? opt.text : (opt.text.includes('(') ? opt.text.split('(')[0].trim() : opt.text)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* 2. SENTENCE BUILDER (Ruled Notebook Lines + Static Bank Slots) */}
            {currentQ.type === 'sentence-builder' && (
              <div className="space-y-6 pt-1">
                {useTypingMode ? (
                  <div className="space-y-2.5">
                    <textarea
                      value={typedSentence}
                      onChange={(e) => setTypedSentence(e.target.value)}
                      disabled={status !== 'idle'}
                      rows={3}
                      placeholder={`Type your ${selectedLanguage?.name || ''} translation (script or romanized)...`}
                      className={`w-full p-4 rounded-2xl border-2 font-bold text-base focus:outline-none transition ${
                        isDark
                          ? 'bg-[#18262d] border-[#38464f] text-white focus:border-[#1cb0f6] placeholder:text-slate-500'
                          : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-[#1cb0f6] placeholder:text-slate-400'
                      }`}
                    />
                    <p className="text-[11px] font-bold text-slate-400">
                      Tip: Both native {selectedLanguage?.name} script and English phonetics are accepted.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Duolingo Ruled Notebook Answer Lines */}
                    <div className="relative min-h-[112px] py-2 flex flex-col justify-between">
                      {/* Horizontal Ruled Guide Lines */}
                      <div className="absolute inset-0 flex flex-col justify-between pointer-events-none py-1">
                        <div className={`w-full border-b-2 ${isDark ? 'border-[#2b3e48]' : 'border-slate-200'}`} />
                        <div className={`w-full border-b-2 ${isDark ? 'border-[#2b3e48]' : 'border-slate-200'}`} />
                        <div className={`w-full border-b-2 ${isDark ? 'border-[#2b3e48]' : 'border-slate-200'}`} />
                      </div>

                      <div className="relative z-10 flex flex-wrap gap-2 items-start min-h-[96px]">
                        {selectedSentenceWords.map((word, wIdx) => {
                          const hasIndic = /[\u0900-\u0D7F]/.test(word) && !word.includes('(');
                          const romanHint = showTransliteration && hasIndic ? transliterateIndic(word) : '';
                          return (
                            <button
                              key={wIdx}
                              onClick={() => {
                                if (status === 'idle') {
                                  sounds.playPop();
                                  setSelectedSentenceWords(prev => prev.filter((_, i) => i !== wIdx));
                                }
                              }}
                              className={`px-3.5 py-2 rounded-2xl font-black text-sm sm:text-base border-2 border-b-4 transition cursor-pointer shadow-xs active:scale-95 flex flex-col items-center leading-tight ${
                                status === 'correct'
                                  ? isDark
                                    ? 'bg-[#18262d] border-[#58cc02] text-[#78e02a]'
                                    : 'bg-emerald-50 border-[#58cc02] text-emerald-800'
                                  : status === 'wrong'
                                  ? isDark
                                    ? 'bg-[#18262d] border-[#ffc800] text-[#ffc800]'
                                    : 'bg-amber-50 border-[#ffc800] text-amber-800'
                                  : isDark
                                  ? 'bg-[#131f24] border-[#38464f] border-b-[#27343b] text-white hover:border-[#ff4b4b]'
                                  : 'bg-white border-slate-200 border-b-slate-300 text-slate-800 hover:border-rose-400'
                              }`}
                              title="Click to return word"
                            >
                              <span>{word}</span>
                              {romanHint && (
                                <span className="text-[10px] font-bold text-[#1cb0f6] mt-0.5">{romanHint}</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Word Bank with Static Placeholder Slots */}
                    <div className="flex flex-wrap gap-2.5 justify-center pt-1">
                      {currentQ.wordBank.map((word, bIdx) => {
                        const timesInSentence = selectedSentenceWords.filter(w => w === word).length;
                        const timesInBank = currentQ.wordBank.filter(w => w === word).length;
                        const isExhausted = timesInSentence >= timesInBank;
                        const hasIndic = /[\u0900-\u0D7F]/.test(word) && !word.includes('(');
                        const romanHint = showTransliteration && hasIndic ? transliterateIndic(word) : '';

                        return (
                          <button
                            key={bIdx}
                            onClick={() => {
                              if (status === 'idle' && !isExhausted) {
                                sounds.playPop();
                                setSelectedSentenceWords(prev => [...prev, word]);
                              }
                            }}
                            disabled={isExhausted || status !== 'idle'}
                            className={`px-4 py-2 rounded-2xl font-black text-sm sm:text-base transition-all border-2 border-b-4 cursor-pointer select-none flex flex-col items-center leading-tight ${
                              isExhausted
                                ? isDark
                                  ? 'bg-[#202f36] border-transparent text-transparent shadow-none cursor-default'
                                  : 'bg-slate-200/80 border-transparent text-transparent shadow-none cursor-default'
                                : isDark
                                ? 'bg-[#131f24] border-[#38464f] border-b-[#27343b] text-white hover:border-[#1cb0f6] active:translate-y-0.5'
                                : 'bg-white border-slate-200 border-b-slate-300 text-slate-800 hover:border-[#1cb0f6] active:translate-y-0.5'
                            }`}
                          >
                            <span>{word}</span>
                            {romanHint && (
                              <span className={`text-[10px] font-bold mt-0.5 ${isExhausted ? 'text-transparent' : 'text-[#1cb0f6]'}`}>
                                {romanHint}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* 3. MATCH PAIRS (Duolingo Blue Selection + Muted Matched Tiles) */}
            {currentQ.type === 'match-pairs' && (
              <div className="pt-2">
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {/* Left Column */}
                  <div className="space-y-3">
                    {currentQ.pairs.map((p, idx) => {
                      const isMatched = matchedPairs.includes(p.left);
                      const isSelected = selectedPairLeft?.left === p.left;

                      return (
                        <button
                          key={idx}
                          onClick={() => handlePairClick('left', p)}
                          disabled={isMatched || status !== 'idle'}
                          className={`relative w-full py-3.5 px-3 rounded-2xl border-2 border-b-4 text-center font-bold text-sm sm:text-base break-words transition-all cursor-pointer flex items-center justify-center gap-2 ${
                            isMatched
                              ? isDark
                                ? 'bg-transparent border-[#202f36] border-b-[#202f36] text-slate-600 cursor-default shadow-none'
                                : 'bg-slate-50 border-slate-200 border-b-slate-200 text-slate-300 cursor-default shadow-none'
                              : pairError && isSelected
                              ? 'animate-shake bg-[#ff4b4b]/15 border-[#ff4b4b] border-b-[#ea2b2b] text-[#ff4b4b]'
                              : isSelected
                              ? isDark
                                ? 'bg-[#1cb0f6]/15 border-[#1cb0f6] border-b-[#1899d6] text-[#49c0f8]'
                                : 'bg-sky-50 border-[#1cb0f6] border-b-[#1899d6] text-[#0284c7]'
                              : isDark
                              ? 'bg-[#131f24] border-[#38464f] border-b-[#27343b] text-slate-100 hover:border-[#1cb0f6]/70'
                              : 'bg-white border-slate-200 border-b-slate-300 text-slate-800 hover:border-[#1cb0f6]'
                          }`}
                        >
                          {isSelected && !isMatched && !pairError && (
                            <span className="w-2.5 h-2.5 rounded-full bg-current opacity-60 shrink-0" />
                          )}
                          <span>{showTransliteration ? p.left : (p.left.includes('(') ? p.left.split('(')[0].trim() : p.left)}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Right Column */}
                  <div className="space-y-3">
                    {shuffledRightPairs.map((p, idx) => {
                      const isMatched = matchedPairs.some(
                        key => currentQ.pairs.find(item => item.left === key)?.right === p.right
                      );
                      const isSelected = selectedPairRight?.right === p.right;

                      return (
                        <button
                          key={idx}
                          onClick={() => handlePairClick('right', p)}
                          disabled={isMatched || status !== 'idle'}
                          className={`w-full py-3.5 px-3 rounded-2xl border-2 border-b-4 text-center font-bold text-sm sm:text-base break-words transition-all cursor-pointer ${
                            isMatched
                              ? isDark
                                ? 'bg-transparent border-[#202f36] border-b-[#202f36] text-slate-600 cursor-default shadow-none'
                                : 'bg-slate-50 border-slate-200 border-b-slate-200 text-slate-300 cursor-default shadow-none'
                              : pairError && isSelected
                              ? 'animate-shake bg-[#ff4b4b]/15 border-[#ff4b4b] border-b-[#ea2b2b] text-[#ff4b4b]'
                              : isSelected
                              ? isDark
                                ? 'bg-[#1cb0f6]/15 border-[#1cb0f6] border-b-[#1899d6] text-[#49c0f8]'
                                : 'bg-sky-50 border-[#1cb0f6] border-b-[#1899d6] text-[#0284c7]'
                              : isDark
                              ? 'bg-[#131f24] border-[#38464f] border-b-[#27343b] text-slate-100 hover:border-[#1cb0f6]/70'
                              : 'bg-white border-slate-200 border-b-slate-300 text-slate-800 hover:border-[#1cb0f6]'
                          }`}
                        >
                          {p.right}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

      </div>

      {/* Bottom Feedback Drawer (Exact Duolingo Match: frame_207s & frame_291s) */}
      {status !== 'completed' && status !== 'failed' && (
        <div className={`shrink-0 border-t-2 px-4 sm:px-8 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] transition-colors z-20 ${
          status === 'correct'
            ? isDark ? 'bg-[#142818] border-[#254524]' : 'bg-[#d7ffb8] border-[#b8f28b]'
            : status === 'wrong'
            ? isDark ? 'bg-[#2a1215] border-[#4f2025]' : 'bg-[#ffdfe0] border-[#ffc1c3]'
            : isDark ? 'bg-[#131f24] border-[#202f36]' : 'bg-white border-slate-200'
        }`}>
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-6 md:min-h-[68px]">
            {/* Left Slot: Idle Utility (Can't Listen Now / Keyboard) OR Feedback Message */}
            {status === 'idle' && (
              <div className="flex items-center justify-center md:justify-start gap-2.5">
                {currentQ?.type === 'listening' && (
                  <button
                    type="button"
                    onClick={() => {
                      sounds.stop();
                      handleContinue();
                    }}
                    className={`px-4 h-[46px] md:h-[50px] rounded-2xl border-2 border-b-4 font-black text-xs uppercase tracking-wider transition cursor-pointer ${
                      isDark
                        ? 'bg-transparent border-[#38464f] text-slate-400 hover:text-white hover:border-slate-500'
                        : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800 hover:border-slate-300'
                    }`}
                  >
                    Can&apos;t listen now
                  </button>
                )}
                {currentQ?.type === 'sentence-builder' && (
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playPop();
                      setUseTypingMode(prev => !prev);
                    }}
                    className={`px-3.5 h-[46px] md:h-[50px] rounded-2xl border-2 border-b-4 transition cursor-pointer active:translate-y-0.5 shrink-0 flex items-center gap-1.5 font-black text-xs uppercase tracking-wider ${
                      useTypingMode
                        ? 'border-[#1cb0f6] bg-[#1cb0f6]/15 text-[#1cb0f6]'
                        : isDark
                        ? 'border-[#38464f] border-b-[#27343b] bg-[#131f24] text-[#1cb0f6] hover:border-[#1cb0f6]'
                        : 'border-slate-200 border-b-slate-300 bg-white text-[#1cb0f6] hover:border-[#1cb0f6]'
                    }`}
                    title={useTypingMode ? 'Switch to word tiles' : 'Use keyboard'}
                  >
                    <Keyboard className="w-5 h-5" />
                    <span className="hidden md:inline">{useTypingMode ? 'USE WORD BANK' : 'USE KEYBOARD'}</span>
                  </button>
                )}
              </div>
            )}

            {status === 'correct' && (
              <div className="flex flex-col gap-2 min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-[#58cc02] text-white flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-6 h-6 md:w-7 md:h-7" />
                    </div>
                    <div className="min-w-0">
                      <h4 className={`font-black text-lg md:text-xl leading-tight ${isDark ? 'text-[#78e02a]' : 'text-[#46a302]'}`}>
                        {isReviewStage || currentQ?.isReview ? 'You fixed it!' : combo >= 2 ? 'Excellent!' : 'Great job!'}
                      </h4>
                      {currentQ?.explanation && showExplainAnswer && (
                        <p className={`text-xs font-bold mt-1 leading-relaxed ${isDark ? 'text-slate-200' : 'text-emerald-950'}`}>
                          {currentQ.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {currentQ?.explanation && !showExplainAnswer && (
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playPop();
                      setShowExplainAnswer(true);
                    }}
                    className={`w-full md:w-fit md:px-4 py-2 rounded-2xl border-2 font-black text-xs uppercase tracking-wider transition cursor-pointer ${
                      isDark
                        ? 'border-[#58cc02]/60 text-[#78e02a] hover:bg-[#58cc02]/10'
                        : 'border-[#58cc02] text-[#46a302] bg-white/60 hover:bg-white'
                    }`}
                  >
                    EXPLAIN MY ANSWER
                  </button>
                )}
              </div>
            )}

            {status === 'wrong' && (
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-[#ff4b4b] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <XCircle className="w-6 h-6 md:w-7 md:h-7" />
                </div>
                <div className="min-w-0">
                  <h4 className={`font-black text-base md:text-lg ${isDark ? 'text-[#ff6b6b]' : 'text-[#ea2b2b]'}`}>
                    Correct solution:
                  </h4>
                  {currentQ?.type === 'sentence-builder' ? (
                    <p className={`text-sm font-black ${isDark ? 'text-rose-100' : 'text-rose-950'}`}>
                      {currentQ.targetSentence} {currentQ.targetRoman ? `(${currentQ.targetRoman})` : ''}
                    </p>
                  ) : currentQ?.options?.find(o => o.correct) ? (
                    <p className={`text-sm font-black ${isDark ? 'text-rose-100' : 'text-rose-950'}`}>
                      {currentQ.options.find(o => o.correct).text}
                    </p>
                  ) : null}
                  {currentQ?.explanation && (
                    <p className={`text-xs font-bold mt-0.5 ${isDark ? 'text-rose-300/90' : 'text-rose-800'}`}>
                      {currentQ.explanation}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Right Slot: Primary Action Button (150x50px on Desktop, full-width on Mobile) */}
            <div className="w-full md:w-auto flex items-center justify-end shrink-0">
              {status === 'idle' ? (
                <button
                  onClick={handleCheckAnswer}
                  disabled={isCheckDisabled()}
                  className={`w-full md:w-auto md:min-w-[150px] h-[50px] px-8 rounded-2xl font-black text-sm uppercase tracking-wider transition-all cursor-pointer ${
                    isCheckDisabled()
                      ? 'btn-duo-gray'
                      : 'btn-duo-green text-white'
                  }`}
                >
                  CHECK
                </button>
              ) : (
                <button
                  onClick={handleContinue}
                  className={`w-full md:w-auto md:min-w-[150px] h-[50px] px-8 rounded-2xl font-black text-sm uppercase tracking-wider transition-all cursor-pointer ${
                    status === 'correct' ? 'btn-duo-green text-white' : 'btn-duo-red text-white'
                  }`}
                >
                  CONTINUE
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Duolingo Quit Session Confirmation Modal */}
      {showQuitConfirm && (
        <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className={`rounded-3xl max-w-sm w-full p-6 text-center space-y-4 border-2 shadow-2xl ${
            isDark ? 'bg-[#18262d] border-[#38464f] text-white' : 'bg-white border-slate-200 text-slate-800'
          }`}>
            <div className="flex justify-center">
              <Mascot mood="sad" size={100} outfit={equippedOutfit} />
            </div>
            <h3 className="text-xl font-black">
              Wait, don't leave!
            </h3>
            <p className={`text-xs font-bold leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              All progress in this lesson will be lost if you quit now.
            </p>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => setShowQuitConfirm(false)}
                className="w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider btn-duo-green text-white cursor-pointer"
              >
                KEEP LEARNING
              </button>
              <button
                onClick={() => {
                  sounds.stop();
                  setShowQuitConfirm(false);
                  onClose();
                }}
                className={`w-full py-2.5 rounded-2xl font-black text-xs uppercase tracking-wider transition cursor-pointer ${
                  isDark ? 'text-[#ff4b4b] hover:bg-[#20333d]' : 'text-rose-600 hover:bg-rose-50'
                }`}
              >
                END SESSION
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalOverlay, document.body) : modalOverlay;
}
