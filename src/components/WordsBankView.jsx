import React, { useMemo, useState } from 'react';
import { Search, Volume2, Turtle, BookMarked, CheckCircle2 } from 'lucide-react';
import { sounds } from '../utils/audio';

function extractMeaning(q) {
  if (q.explanation) {
    const first = q.explanation.split(/[.;]/)[0].trim();
    if (first && first.length <= 72) return first;
  }
  const quoted = q.prompt?.match(/['"]([^'"]+)['"]/)?.[1];
  if (quoted) return quoted;
  if (q.type === 'multiple-choice' || q.type === 'listening' || q.type === 'fill-blank') {
    const correct = q.options?.find((o) => o.correct)?.text || '';
    const paren = correct.match(/\(([^)]+)\)/)?.[1];
    if (paren && paren.includes('-')) return paren.split(/\s+-\s+/)[1]?.trim() || paren;
    if (correct && !/[\u0900-\u0D7F]/.test(correct)) return correct;
  }
  return q.prompt?.replace(/^(Build|Translate)\s*:\s*/i, '') || '';
}

function extractRoman(q) {
  if (q.targetRoman) return q.targetRoman;
  const audioNorm = (q.audioText || '').split('(')[0].trim().toLowerCase();
  const correct = q.options?.find((o) => o.correct)?.text || '';
  const paren = correct.match(/\(([^)]+)\)/)?.[1] || '';
  const prefix = correct.split('(')[0].trim().toLowerCase();
  if (paren && prefix && audioNorm && (prefix === audioNorm || prefix.includes(audioNorm) || audioNorm.includes(prefix))) {
    return paren.split(/\s+-\s+/)[0].trim();
  }
  return '';
}

export default function WordsBankView({
  selectedLanguage,
  completedLessons = {},
  theme = 'dark'
}) {
  const isDark = theme === 'dark';
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState('all'); // 'all' | 'learned'

  const words = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const unit of (selectedLanguage?.units || [])) {
      for (const lesson of (unit.lessons || [])) {
        const isLearned = Boolean(completedLessons[lesson.id]);
        for (const q of (lesson.questions || [])) {
          const text = (q.audioText || q.targetSentence || '').split('(')[0].trim();
          if (!text || seen.has(text)) continue;
          seen.add(text);
          list.push({
            id: `${lesson.id}_${q.id}`,
            text,
            roman: extractRoman(q),
            meaning: extractMeaning(q),
            unitTitle: unit.title?.includes(':') ? unit.title.split(':')[1].trim() : unit.title,
            learned: isLearned
          });
        }
      }
    }
    return list;
  }, [selectedLanguage, completedLessons]);

  const learnedCount = useMemo(() => words.filter((w) => w.learned).length, [words]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return words.filter((w) => {
      if (scope === 'learned' && !w.learned) return false;
      if (!needle) return true;
      return (
        w.text.toLowerCase().includes(needle) ||
        w.roman.toLowerCase().includes(needle) ||
        w.meaning.toLowerCase().includes(needle)
      );
    });
  }, [words, query, scope]);

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-16 select-none">
      {/* Header */}
      <div className={`rounded-2xl border-2 p-4 sm:p-5 flex items-center justify-between gap-4 ${
        isDark ? 'bg-[#18262d] border-[#2b3e48]' : 'bg-white border-slate-200'
      }`}>
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[#1cb0f6]/15 border border-[#1cb0f6]/30 text-[#1cb0f6] flex items-center justify-center shrink-0">
            <BookMarked className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-tight">
              Words • {selectedLanguage?.name}
            </h1>
            <p className={`text-xs font-bold mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {learnedCount} learned of {words.length} course phrases • tap to hear native audio
            </p>
          </div>
        </div>
      </div>

      {/* Search + Scope Filters */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className={`flex-1 flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border-2 ${
          isDark ? 'bg-[#131f24] border-[#2b3e48] focus-within:border-[#1cb0f6]' : 'bg-white border-slate-200 focus-within:border-[#1cb0f6]'
        }`}>
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${selectedLanguage?.name} words, phonetics, or meaning...`}
            className="w-full bg-transparent text-sm font-bold focus:outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {[
            { id: 'all', label: `All (${words.length})` },
            { id: 'learned', label: `Learned (${learnedCount})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                sounds.playPop();
                setScope(tab.id);
              }}
              className={`px-3.5 py-2.5 rounded-2xl border-2 font-black text-xs uppercase tracking-wider transition cursor-pointer ${
                scope === tab.id
                  ? 'bg-[#1cb0f6] border-[#1cb0f6] text-white'
                  : isDark
                  ? 'bg-[#18262d] border-[#2b3e48] text-slate-300 hover:border-slate-500'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Words List */}
      {filtered.length > 0 ? (
        <div className={`rounded-2xl border-2 divide-y overflow-hidden ${
          isDark ? 'bg-[#18262d] border-[#2b3e48] divide-[#2b3e48]' : 'bg-white border-slate-200 divide-slate-100'
        }`}>
          {filtered.map((w) => (
            <div
              key={w.id}
              onClick={() => sounds.speak(w.text, selectedLanguage?.code || 'hi-IN', 0.9, w.roman)}
              className={`px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer transition ${
                isDark ? 'hover:bg-[#20333d]/60' : 'hover:bg-slate-50'
              }`}
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-base font-black text-slate-900 dark:text-white leading-snug break-words">
                    {w.text}
                  </span>
                  {w.learned && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#58cc02] shrink-0" title="Learned" />
                  )}
                </div>
                {w.roman && (
                  <p className="text-xs font-bold text-[#1cb0f6]">
                    {w.roman}
                  </p>
                )}
                {w.meaning && (
                  <p className={`text-xs font-semibold truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    {w.meaning}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    sounds.speak(w.text, selectedLanguage?.code || 'hi-IN', 0.9, w.roman);
                  }}
                  aria-label={`Listen to ${w.text}`}
                  title="Listen"
                  className="p-2 rounded-xl bg-[#1cb0f6]/15 text-[#1cb0f6] hover:bg-[#1cb0f6] hover:text-white transition cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    sounds.speak(w.text, selectedLanguage?.code || 'hi-IN', 0.6, w.roman);
                  }}
                  aria-label={`Listen slower to ${w.text}`}
                  title="Listen slower"
                  className={`p-2 rounded-xl transition cursor-pointer ${
                    isDark ? 'bg-[#131f24] text-slate-400 hover:text-[#58cc02]' : 'bg-slate-100 text-slate-500 hover:text-[#58cc02]'
                  }`}
                >
                  <Turtle className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={`rounded-2xl border-2 p-8 text-center space-y-2 ${
          isDark ? 'bg-[#18262d] border-[#2b3e48]' : 'bg-white border-slate-200'
        }`}>
          <p className="font-black text-base text-slate-900 dark:text-white">
            {scope === 'learned' && learnedCount === 0 ? 'No learned words yet' : 'No matching words'}
          </p>
          <p className="text-xs font-bold text-slate-400">
            {scope === 'learned' && learnedCount === 0
              ? 'Finish a lesson on the Learn path to unlock words here!'
              : 'Try a different search term or switch to All.'}
          </p>
        </div>
      )}
    </div>
  );
}
