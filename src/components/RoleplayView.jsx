import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MessageSquare, Mic, MicOff, Volume2, X, CheckCircle2, XCircle, RotateCcw, Eye } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../utils/audio';
import { loadRoleplays, getCachedRoleplays } from '../data/coursesMeta';
import Mascot from './Mascot';

function normalizeSpeech(str) {
  return (str || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isSpeechMatch(transcript, targetText, phonetics) {
  const spoken = normalizeSpeech(transcript);
  if (!spoken) return false;
  const targets = [normalizeSpeech(targetText), normalizeSpeech(phonetics)].filter(Boolean);
  for (const t of targets) {
    if (spoken === t || t.includes(spoken) || spoken.includes(t)) return true;
    const tWords = t.split(' ').filter(w => w.length > 1);
    const sWords = new Set(spoken.split(' '));
    if (tWords.length > 0) {
      let hits = 0;
      for (const w of tWords) {
        if (sWords.has(w)) hits++;
      }
      if (hits / tWords.length >= 0.35) return true;
    }
  }
  return false;
}

export default function RoleplayView({ selectedLanguage, onAwardActivity, theme = 'dark' }) {
  const isDark = theme === 'dark';
  const langId = selectedLanguage?.id || 'hindi';

  const [roleplayMap, setRoleplayMap] = useState({});
  const conversations = roleplayMap[langId] || getCachedRoleplays(langId) || [];
  const isLoading = !roleplayMap[langId] && !getCachedRoleplays(langId);

  useEffect(() => {
    let cancelled = false;
    if (roleplayMap[langId] || getCachedRoleplays(langId)) return;
    loadRoleplays(langId).then((list) => {
      if (!cancelled) {
        setRoleplayMap(prev => ({ ...prev, [langId]: list || [] }));
      }
    });
    return () => { cancelled = true; };
  }, [langId, roleplayMap]);

  const [completedRoleplays, setCompletedRoleplays] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bhasha_completed_roleplays') || '{}');
    } catch {
      return {};
    }
  });

  const [activeConv, setActiveConv] = useState(null);
  const [turnIdx, setTurnIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [feedback, setFeedback] = useState(null); // 'correct' | 'wrong'
  const [convCompleted, setConvCompleted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechTranscript, setSpeechTranscript] = useState('');
  const [speechError, setSpeechError] = useState(null);
  const [voiceWarning, setVoiceWarning] = useState(false);
  const [showTurnHint, setShowTurnHint] = useState(false);
  const recognitionRef = useRef(null);
  const bottomRef = useRef(null);
  const timersRef = useRef([]);

  const clearRoleplayTimers = () => {
    timersRef.current.forEach(t => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }
      timersRef.current.forEach(t => clearTimeout(t));
      sounds.stop();
    };
  }, []);

  useEffect(() => {
    if (!activeConv) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        clearRoleplayTimers();
        if (recognitionRef.current) {
          try { recognitionRef.current.abort(); } catch {}
        }
        sounds.stop();
        setIsListening(false);
        setActiveConv(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeConv]);

  useEffect(() => {
    if (activeConv && (turnIdx > 0 || convCompleted)) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [turnIdx, activeConv, convCompleted]);

  const speakPhrase = (text, phonetics = '') => {
    const res = sounds.speak(text, selectedLanguage?.code || 'hi-IN', 0.9, phonetics);
    setVoiceWarning(res && res.ok && !res.hasVoice);
  };

  const handleStartConv = (conv) => {
    clearRoleplayTimers();
    sounds.playPop();
    setActiveConv(conv);
    setTurnIdx(0);
    setSelectedOption(null);
    setFeedback(null);
    setConvCompleted(false);
    setSpeechTranscript('');
    setSpeechError(null);
    setVoiceWarning(false);
    setShowTurnHint(false);

    if (conv.turns[0]?.speaker === 'partner') {
      const t = setTimeout(() => {
        speakPhrase(conv.turns[0].text, getTurnPhonetics(conv.turns[0]));
      }, 350);
      timersRef.current.push(t);
    }
  };

  const handleCloseConv = () => {
    clearRoleplayTimers();
    sounds.stop();
    sounds.playPop();
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch {}
    }
    setIsListening(false);
    setActiveConv(null);
  };

  const currentTurn = activeConv ? activeConv.turns[turnIdx] : null;
  const getTurnText = (turn) => turn?.speaker === 'user' ? (turn.targetText || turn.text || '') : (turn?.text || '');
  const getTurnPhonetics = (turn) => turn?.phonetics || turn?.roman || '';

  const advanceTurn = () => {
    setFeedback(null);
    setSelectedOption(null);
    setSpeechTranscript('');
    setSpeechError(null);
    setShowTurnHint(false);

    const nextTurn = turnIdx + 1;
    if (nextTurn < activeConv.turns.length) {
      setTurnIdx(nextTurn);
      const next = activeConv.turns[nextTurn];
      if (next?.speaker === 'partner') {
        const t = setTimeout(() => {
          speakPhrase(next.text, getTurnPhonetics(next));
        }, 300);
        timersRef.current.push(t);
      }
    } else {
      sounds.playFanfare();
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      setConvCompleted(true);
      const alreadyDone = !!completedRoleplays[activeConv.id];
      const xpReward = activeConv.xpReward || 25;
      const gemReward = alreadyDone ? 5 : 15;
      if (!alreadyDone) {
        const updated = { ...completedRoleplays, [activeConv.id]: true };
        setCompletedRoleplays(updated);
        localStorage.setItem('bhasha_completed_roleplays', JSON.stringify(updated));
      }
      onAwardActivity?.(xpReward, gemReward);
    }
  };

  const handleAnswer = (isCorrect, opt = null) => {
    if (feedback === 'correct') return;
    if (isListening && recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch {}
      setIsListening(false);
    }
    if (opt) setSelectedOption(opt);

    if (isCorrect) {
      sounds.playCorrect();
      setFeedback('correct');
      setSpeechError(null);
      const t = setTimeout(() => {
        advanceTurn();
      }, 1050);
      timersRef.current.push(t);
    } else {
      sounds.playWrong();
      setFeedback('wrong');
      const t = setTimeout(() => {
        setFeedback(null);
        setSelectedOption(null);
      }, 1400);
      timersRef.current.push(t);
    }
  };

  // Web Speech Recognition checking both native script and romanized pronunciation
  const startSpeechRecognition = (targetText, phonetics) => {
    sounds.playPop();
    setSpeechError(null);
    setSpeechTranscript('');

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechError('Microphone not supported in this browser — tap the matching reply below!');
      return;
    }

    try {
      const rec = new SpeechRecognition();
      recognitionRef.current = rec;
      rec.lang = selectedLanguage?.code || 'hi-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 3;

      rec.onstart = () => setIsListening(true);

      rec.onresult = (event) => {
        setIsListening(false);
        const alternatives = Array.from(event.results[0] || []).map(alt => alt.transcript);
        const primary = alternatives[0] || '';
        setSpeechTranscript(primary);

        const matched = alternatives.some(alt => isSpeechMatch(alt, targetText, phonetics));
        if (matched) {
          handleAnswer(true);
        } else {
          sounds.playWrong();
          setFeedback('wrong');
          setSpeechError(`Heard "${primary}". Try speaking "${phonetics || targetText}" again, or pick a reply below.`);
          setTimeout(() => setFeedback(null), 1300);
        }
      };

      rec.onerror = (e) => {
        setIsListening(false);
        if (e.error === 'no-speech') {
          setSpeechError("Didn't hear anything — tap the mic to try again or pick a reply below.");
        } else {
          setSpeechError('Microphone blocked or unavailable. Tap the best reply below to respond.');
        }
      };

      rec.onend = () => setIsListening(false);
      rec.start();
    } catch {
      setIsListening(false);
      setSpeechError('Could not start microphone. Tap the best reply below to respond.');
    }
  };

  const stopSpeechRecognition = () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      setIsListening(false);
    }
  };

  // Active Roleplay Session View
  if (activeConv) {
    const userTargetText = currentTurn ? getTurnText(currentTurn) : '';
    const userPhonetics = currentTurn ? getTurnPhonetics(currentTurn) : '';
    const turnOptions = currentTurn?.options || [];

    const overlay = (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={activeConv.title}
        className={`fixed inset-0 w-screen h-dvh z-50 flex flex-col justify-between select-none ${
          isDark ? 'bg-[#131f24] text-white' : 'bg-white text-slate-800'
        }`}
      >
        {/* Top Header */}
        <div className={`shrink-0 max-w-2xl w-full mx-auto px-4 py-4 flex items-center justify-between gap-4 ${
          isDark ? 'border-b border-[#2b3e48]' : 'border-b border-slate-100'
        }`}>
          <button
            onClick={handleCloseConv}
            aria-label="Close conversation"
            className="p-2 rounded-2xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-6 h-6 stroke-[2.5]" />
          </button>

          <div className="flex-1 h-3.5 bg-slate-200 dark:bg-[#20333d] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1cb0f6] transition-all duration-300 rounded-full"
              style={{ width: `${((turnIdx + 1) / activeConv.turns.length) * 100}%` }}
            />
          </div>

          <span className="text-xs font-black text-[#1cb0f6] bg-[#1cb0f6]/10 px-3 py-1 rounded-full">
            +{activeConv.xpReward || 25} XP
          </span>
        </div>

        {/* Non-scrolling Voice Pack Notice Strip (never clips under sticky header) */}
        {voiceWarning && (
          <div className="shrink-0 max-w-2xl w-full mx-auto px-4 pt-2">
            <p className="text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-1.5 text-center">
              Playing phonetic audio — native {selectedLanguage?.name} voice isn't installed on this device.
            </p>
          </div>
        )}

        {/* Chat Stream Body */}
        <div className="max-w-xl w-full mx-auto flex-1 px-4 py-5 overflow-y-auto no-scrollbar space-y-4">
          <div className="text-center pb-2">
            <span className="text-3xl">{activeConv.icon}</span>
            <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1">
              {activeConv.title}
            </h2>
            <p className="text-xs font-semibold text-slate-400">
              Conversation with {activeConv.partnerName}
            </p>
          </div>

          {activeConv.turns.slice(0, turnIdx + 1).map((turn, idx) => {
            const isPartner = turn.speaker === 'partner';
            const isCurrentUserTurn = idx === turnIdx && !isPartner && !convCompleted;
            const bubbleText = getTurnText(turn);
            const bubblePhonetics = getTurnPhonetics(turn);
            const hasChoiceQuiz = Array.isArray(turn.options) && turn.options.length > 0;

            if (isCurrentUserTurn) {
              const showSpoiledTarget = !hasChoiceQuiz || feedback === 'correct' || showTurnHint;
              return (
                <div key={idx} className="p-4 rounded-3xl border-2 border-dashed border-[#1cb0f6]/50 bg-[#1cb0f6]/5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#1cb0f6]">
                      Your Turn
                    </span>
                    {hasChoiceQuiz && feedback !== 'correct' && (
                      <button
                        type="button"
                        onClick={() => setShowTurnHint(prev => !prev)}
                        className="text-[10px] font-black uppercase tracking-wider text-[#1cb0f6] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>{showTurnHint ? 'Hide Hint' : 'Hint'}</span>
                      </button>
                    )}
                  </div>
                  <p className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                    {turn.prompt || 'Respond naturally'}
                  </p>
                  {showSpoiledTarget ? (
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#1cb0f6]/20">
                      <div>
                        <p className="text-sm font-black text-slate-800 dark:text-slate-100">
                          {bubbleText}
                        </p>
                        {bubblePhonetics && (
                          <p className="text-xs font-bold text-[#1cb0f6]">
                            {bubblePhonetics}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => speakPhrase(bubbleText, bubblePhonetics)}
                        aria-label="Hear target pronunciation"
                        className="p-2.5 rounded-xl bg-[#1cb0f6] hover:bg-[#1899d6] text-white cursor-pointer shrink-0 shadow-sm"
                        title="Hear Target Pronunciation"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Choose the matching {selectedLanguage?.name} reply below or speak it aloud.
                    </p>
                  )}
                </div>
              );
            }

            return (
              <div
                key={idx}
                className={`flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300 ${
                  isPartner ? 'justify-start' : 'justify-end flex-row-reverse'
                }`}
              >
                <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-[#20333d] border border-slate-200 dark:border-[#2b3e48] flex items-center justify-center text-xl shrink-0">
                  {isPartner ? (activeConv.partnerAvatar || '👤') : '🎯'}
                </div>

                <div className={`max-w-[80%] p-4 rounded-3xl border-2 space-y-1 ${
                  isPartner
                    ? isDark ? 'bg-[#18262d] border-[#38464f] text-white rounded-tl-none' : 'bg-white border-slate-200 text-slate-800 shadow-sm rounded-tl-none'
                    : 'bg-[#1cb0f6] border-[#1cb0f6] text-white rounded-tr-none'
                }`}>
                  <p className="text-base sm:text-lg font-bold leading-relaxed">
                    {bubbleText}
                  </p>
                  {bubblePhonetics && (
                    <p className={`text-xs font-semibold ${isPartner ? 'text-[#1cb0f6]' : 'text-white/90'}`}>
                      {bubblePhonetics}
                    </p>
                  )}
                  {turn.english && (
                    <p className={`text-xs font-medium ${isPartner ? 'text-slate-400' : 'text-white/80'}`}>
                      "{turn.english}"
                    </p>
                  )}
                </div>

                {isPartner && (
                  <button
                    onClick={() => speakPhrase(bubbleText, bubblePhonetics)}
                    className="p-2 rounded-xl text-slate-400 hover:text-[#1cb0f6] transition cursor-pointer self-center"
                    title="Replay Audio"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}

          {convCompleted && (
            <div className="text-center py-6 space-y-4 animate-in zoom-in-95 duration-300">
              <div className="flex justify-center">
                <Mascot mood="cheering" size={120} />
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                Dialogue Completed!
              </h3>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                You earned +{activeConv.xpReward || 25} XP in {selectedLanguage.name}!
              </p>
              <button
                onClick={handleCloseConv}
                className="px-8 py-3.5 rounded-2xl bg-[#58cc02] hover:bg-[#46a302] text-white font-black text-sm uppercase tracking-wider shadow-[0_4px_0_#46a302] cursor-pointer"
              >
                CONTINUE
              </button>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Bottom Interactive Controls */}
        {!convCompleted && currentTurn && currentTurn.speaker === 'partner' && (
          <div className={`w-full border-t p-4 sm:p-5 ${
            isDark ? 'bg-[#18262d] border-[#2b3e48]' : 'bg-white border-slate-200'
          }`}>
            <div className="max-w-xl mx-auto flex items-center justify-between gap-4">
              <button
                onClick={() => speakPhrase(currentTurn.text)}
                className="px-4 py-3 rounded-2xl border-2 border-slate-200 dark:border-[#38464f] font-black text-xs uppercase tracking-wider text-slate-600 dark:text-slate-200 hover:border-[#1cb0f6] cursor-pointer flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Replay</span>
              </button>
              <button
                onClick={advanceTurn}
                className="flex-1 sm:flex-none px-8 py-3.5 rounded-2xl btn-duo-green text-white font-black text-sm uppercase tracking-wider cursor-pointer"
              >
                {turnIdx + 1 >= activeConv.turns.length ? 'FINISH DIALOGUE' : 'CONTINUE'}
              </button>
            </div>
          </div>
        )}

        {!convCompleted && currentTurn && currentTurn.speaker === 'user' && (
          <div className={`w-full border-t p-4 sm:p-5 ${
            feedback === 'correct'
              ? 'bg-[#58cc02]/15 border-[#58cc02]'
              : feedback === 'wrong'
              ? 'bg-[#ff4b4b]/15 border-[#ff4b4b]'
              : isDark ? 'bg-[#18262d] border-[#2b3e48]' : 'bg-white border-slate-200'
          }`}>
            <div className="max-w-xl mx-auto space-y-3">
              {speechTranscript && (
                <div className="p-2.5 rounded-2xl bg-slate-100 dark:bg-[#20333d] border border-slate-200 dark:border-[#2b3e48] text-center text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Heard: "{speechTranscript}"
                </div>
              )}

              {/* Option Chips (Tap to Respond) */}
              {turnOptions.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Choose the best reply or speak aloud:
                  </p>
                  {turnOptions.map((opt, oIdx) => {
                    const isPicked = selectedOption === opt;
                    let cls = isDark
                      ? 'bg-[#131f24] border-[#38464f] text-slate-100 hover:border-[#1cb0f6]'
                      : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-[#1cb0f6]';
                    if (isPicked && feedback === 'correct') {
                      cls = 'bg-[#58cc02] border-[#58cc02] text-white';
                    } else if (isPicked && feedback === 'wrong') {
                      cls = 'bg-[#ff4b4b] border-[#ff4b4b] text-white';
                    }

                    return (
                      <button
                        key={oIdx}
                        onClick={() => handleAnswer(!!opt.correct, opt)}
                        className={`w-full p-3 rounded-2xl border-2 text-left transition cursor-pointer flex items-center justify-between gap-2 ${cls}`}
                      >
                        <div>
                          <p className="text-sm font-black">{opt.text}</p>
                          {opt.phonetics && (
                            <p className={`text-[11px] font-semibold ${isPicked && feedback ? 'text-white/90' : 'text-[#1cb0f6]'}`}>
                              {opt.phonetics}
                            </p>
                          )}
                        </div>
                        {isPicked && feedback === 'correct' && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                        {isPicked && feedback === 'wrong' && <XCircle className="w-5 h-5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {feedback === 'wrong' && (
                <div className="p-2.5 rounded-2xl bg-[#ff4b4b]/15 border border-[#ff4b4b]/40 text-[#ff4b4b] text-xs font-black flex items-center gap-2">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>Not quite! Check your prompt above and try a different reply.</span>
                </div>
              )}

              {/* Mic Speaking Action */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
                <button
                  onClick={() => {
                    if (isListening) {
                      stopSpeechRecognition();
                    } else {
                      startSpeechRecognition(userTargetText, userPhonetics);
                    }
                  }}
                  className={`w-full sm:w-auto px-7 py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition cursor-pointer ${
                    isListening
                      ? 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse ring-4 ring-rose-500/30'
                      : 'btn-duo-blue text-white'
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-4 h-4" />
                      <span>LISTENING... (TAP TO STOP)</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      <span>SPEAK ALOUD</span>
                    </>
                  )}
                </button>
              </div>

              {speechError && (
                <p className="text-center text-[11px] font-bold text-amber-500">
                  {speechError}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    );

    return typeof document !== 'undefined' ? createPortal(overlay, document.body) : overlay;
  }

  // Conversation Shelf / Overview
  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-16 select-none">
      {/* Compact Duolingo Roleplay Header */}
      <div className={`rounded-2xl border-2 p-4 sm:p-5 flex items-center justify-between gap-3.5 ${
        isDark ? 'bg-[#18262d] border-[#2b3e48]' : 'bg-white border-slate-200'
      }`}>
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[#1cb0f6]/15 border border-[#1cb0f6]/30 text-[#1cb0f6] flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-tight">
              Roleplay • {selectedLanguage.name}
            </h1>
            <p className={`text-xs font-bold mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Speak through real Indian scenarios with Sheru
            </p>
          </div>
        </div>

        <div className="shrink-0">
          <Mascot mood="happy" size={50} outfit="chaiwala" />
        </div>
      </div>

      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-400">
          <div className="w-8 h-8 rounded-full border-4 border-cyan-500/30 border-t-cyan-500 animate-spin" />
          <p className="text-xs font-black uppercase tracking-wider">Loading {selectedLanguage.name} scenarios...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {conversations.map((conv) => {
            const isDone = !!completedRoleplays[conv.id];
            return (
              <div
                key={conv.id}
                className={`rounded-2xl p-4 sm:p-5 border-2 transition-all flex flex-col justify-between group ${
                  isDark
                    ? 'bg-[#18262d] border-[#2b3e48] hover:border-[#1cb0f6]'
                    : 'bg-white border-slate-200 hover:border-[#1cb0f6] shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-3xl p-3 rounded-2xl bg-slate-100 dark:bg-[#20333d] border border-slate-200 dark:border-[#2b3e48]">
                      {conv.icon}
                    </span>

                    <span className={`text-xs font-black px-2.5 py-1 rounded-full flex items-center gap-1 ${
                      isDone ? 'bg-emerald-500/20 text-emerald-500' : 'bg-cyan-500/20 text-[#1cb0f6]'
                    }`}>
                      {isDone ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Completed</span>
                        </>
                      ) : (
                        <span>+{conv.xpReward || 25} XP</span>
                      )}
                    </span>
                  </div>

                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    {conv.partnerName}
                  </span>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-[#1cb0f6] transition mt-0.5">
                    {conv.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1 leading-relaxed">
                    {conv.subtitle}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-[#2b3e48]">
                  <button
                    onClick={() => handleStartConv(conv)}
                    className={`w-full py-3 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer ${
                      isDone ? 'btn-duo-green text-white' : 'btn-duo-blue text-white'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{isDone ? 'PRACTICE AGAIN' : 'START CONVERSATION'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
