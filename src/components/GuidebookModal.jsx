import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, BookOpen, Volume2, Sparkles } from 'lucide-react';
import { sounds } from '../utils/audio';

function isMostlyAscii(str) {
  return Boolean(str && /[A-Za-z]/.test(str) && !/[\u0900-\u0D7F]/.test(str));
}

function extractPhraseFromQuestion(q) {
  if (!q?.audioText) return null;
  const audio = q.audioText.trim();
  const correctOpt = q.options?.find(o => o.correct)?.text || '';
  const parenMatch = correctOpt.match(/\(([^)]+)\)/);
  const optMain = correctOpt.replace(/ *\([^)]*\) */g, '').trim();
  const optRoman = parenMatch ? parenMatch[1].trim() : '';

  let roman = q.targetRoman || '';
  if (!roman && optRoman && optMain === audio) {
    roman = optRoman;
  }
  if (!roman && q.prompt) {
    const promptParen = q.prompt.match(/\(([^)]+)\)/);
    if (promptParen && isMostlyAscii(promptParen[1])) {
      roman = promptParen[1].trim();
    }
  }

  let meaning = '';
  if (optMain && isMostlyAscii(optMain) && optMain !== audio) {
    meaning = optMain;
  } else if (optMain && optRoman && isMostlyAscii(optRoman)) {
    // Check prompt for explicit English phrase target first
    const promptQuote =
      q.prompt?.match(/(?:Build:?|phrase for|meaning of|word for|say|reply:)\s*['"]([^'"]+)['"]/i) ||
      q.prompt?.match(/['"]([A-Za-z0-9\s,!?/-]{2,60})['"]/);
    if (promptQuote && isMostlyAscii(promptQuote[1])) {
      meaning = promptQuote[1].trim();
    }
  }

  if (!meaning && q.prompt) {
    const quoted =
      q.prompt.match(/(?:Build:?|phrase for|meaning of|word for|say|reply:)\s*['"]([^'"]+)['"]/i) ||
      q.prompt.match(/['"]([A-Za-z0-9\s,!?/-]{2,60})['"]/);
    if (quoted && isMostlyAscii(quoted[1])) {
      meaning = quoted[1].trim();
    }
  }

  if (!meaning && q.explanation && !/^Try|^Review/i.test(q.explanation)) {
    meaning = q.explanation;
  }

  return {
    audioText: audio,
    roman,
    meaning
  };
}

export default function GuidebookModal({
  isOpen,
  onClose,
  unit,
  selectedLanguage,
  theme = 'light'
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        sounds.stop();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !unit) return null;
  const isDark = theme === 'dark';

  const guideExplanation = unit.guidebook?.explanation || unit.guidebook?.summary || unit.description;
  const guideTips = unit.guidebook?.tips?.length
    ? unit.guidebook.tips
    : ['In Indian languages, respectful pronouns and verb endings adjust based on who you are addressing!'];

  // Extract key vocabulary: curated unit.guidebook.keyPhrases first, then clean Q&A / pairs extraction
  const keyPhrases = [];
  const pushUniquePhrase = (item) => {
    if (!item?.audioText) return;
    const norm = item.audioText.trim();
    if (!keyPhrases.some(p => p.audioText.trim() === norm)) {
      keyPhrases.push({
        audioText: norm,
        roman: item.roman || '',
        meaning: item.meaning || ''
      });
    }
  };

  if (Array.isArray(unit.guidebook?.keyPhrases)) {
    unit.guidebook.keyPhrases.forEach(p => {
      pushUniquePhrase({
        audioText: p.native || p.audioText || '',
        roman: p.roman || '',
        meaning: p.meaning || ''
      });
    });
  }

  unit.lessons?.forEach(l => {
    l.questions?.forEach(q => {
      if (q.audioText) {
        pushUniquePhrase(extractPhraseFromQuestion(q));
      }
      if (q.pairs) {
        q.pairs.forEach(pair => {
          const rawText = pair.left.split('(')[0].trim();
          const roman = pair.left.includes('(') ? pair.left.split('(')[1].replace(')', '').trim() : '';
          pushUniquePhrase({
            audioText: rawText,
            roman,
            meaning: pair.right
          });
        });
      }
    });
  });

  const handleClose = () => {
    sounds.stop();
    sounds.playPop();
    onClose();
  };

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guidebook-modal-title"
      onClick={handleClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden border transition-colors ${
          isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'
        }`}
      >

        {/* Header */}
        <div className={`px-6 py-5 border-b flex items-center justify-between ${
          isDark ? 'bg-slate-800/80 border-slate-700 text-white' : 'bg-emerald-500 text-white border-emerald-600'
        }`}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-2xl bg-white/20 backdrop-blur shrink-0">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-black uppercase tracking-wider opacity-90 block">
                Unit Guidebook • {selectedLanguage.name}
              </span>
              <h2 id="guidebook-modal-title" className="text-lg sm:text-xl font-black truncate">
                {unit.guidebook?.title || unit.title}
              </h2>
            </div>
          </div>

          <button
            onClick={handleClose}
            aria-label="Close guidebook"
            title="Close guidebook"
            className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Guidebook Body */}
        <div className="p-6 overflow-y-auto no-scrollbar space-y-6">

          {/* Unit Overview */}
          <div className={`p-4 rounded-2xl border ${
            isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'
          }`}>
            <h3 className="font-extrabold text-sm text-emerald-500 uppercase tracking-wider mb-1">
              Unit Objective &amp; Script Guide
            </h3>
            <p className="text-sm font-semibold leading-relaxed">
              {guideExplanation}
            </p>
          </div>

          {/* Key Phrases Section */}
          <div className="space-y-3">
            <h3 className="font-black text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Key Phrases &amp; Pronunciation</span>
            </h3>

            <div className="grid grid-cols-1 gap-2.5">
              {keyPhrases.slice(0, 8).map((phrase, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition ${
                    isDark ? 'bg-slate-800/40 border-slate-700/80 hover:border-emerald-500/50' : 'bg-white border-slate-200 hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() => sounds.speak(phrase.audioText, selectedLanguage.code, 0.9, phrase.roman)}
                      className="p-2.5 rounded-xl btn-duo-blue text-white cursor-pointer shrink-0"
                      aria-label={`Listen to ${phrase.audioText}`}
                      title="Listen"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                      <p className="text-base font-black text-slate-900 dark:text-slate-100">
                        {phrase.audioText}
                      </p>
                      {phrase.roman && (
                        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          {phrase.roman}
                        </p>
                      )}
                    </div>
                  </div>

                  {phrase.meaning && (
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-300 max-w-[240px] text-right leading-snug">
                      {phrase.meaning}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Grammar & Cultural Tips */}
          <div className={`p-4 rounded-2xl border space-y-2 ${
            isDark ? 'bg-amber-950/20 border-amber-900/40 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}>
            <h4 className="font-black text-xs uppercase tracking-wider flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
              <span>💡</span> Guru Sheru's Unit Tips
            </h4>
            <ul className="space-y-1.5 text-xs font-semibold leading-relaxed list-disc pl-4">
              {guideTips.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
          </div>

        </div>

        {/* Footer */}
        <div className={`px-6 py-4 border-t flex items-center justify-end ${
          isDark ? 'bg-slate-800/60 border-slate-800' : 'bg-slate-50 border-slate-100'
        }`}>
          <button
            onClick={handleClose}
            className="px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider btn-duo-green text-white cursor-pointer"
          >
            Got it!
          </button>
        </div>

      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
