import React, { useState, Suspense, lazy } from 'react';
import { PenTool, BookMarked, AlertCircle, MessageSquare, BookOpen, Globe2 } from 'lucide-react';
import { sounds } from '../utils/audio';
import LettersView from './LettersView';
import WordsBankView from './WordsBankView';
import MistakesInboxView from './MistakesInboxView';
import RoleplayView from './RoleplayView';
import LanguageMatrixView from './LanguageMatrixView';

const CulturalStories = lazy(() => import('./CulturalStories'));

export default function AksharaTrainer({
  selectedLanguage,
  completedLessons = {},
  onAddGems,
  onAwardActivity,
  onPracticeHeart,
  onNavigateLearn,
  initialSubMode = 'letters',
  onSelectTab = null,
  theme = 'dark'
}) {
  const isDark = theme === 'dark';
  const [subMode, setSubMode] = useState(initialSubMode);
  const [prevInitial, setPrevInitial] = useState(initialSubMode);

  if (initialSubMode !== prevInitial) {
    setPrevInitial(initialSubMode);
    setSubMode(initialSubMode);
  }

  const handleSelectMode = (mode) => {
    sounds.playPop();
    setSubMode(mode);
    onSelectTab?.(mode);
  };

  const handleReward = (xp, gems = 5) => {
    if (onAwardActivity) {
      onAwardActivity(xp, gems);
    } else if (onAddGems) {
      onAddGems(gems);
    }
  };

  const inactiveBtnStyle = isDark
    ? 'text-slate-400 [@media(hover:hover)]:hover:text-white [@media(hover:hover)]:hover:bg-[#20333d]'
    : 'text-slate-600 [@media(hover:hover)]:hover:text-slate-900 [@media(hover:hover)]:hover:bg-white';

  return (
    <div className="space-y-4">
      {/* Practice Hub Single-Row Sub-Navigation Strip */}
      <div className={`flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1 pr-6 sm:pr-1 [mask-image:linear-gradient(to_right,black_90%,transparent)] sm:[mask-image:none] rounded-2xl border-2 ${
        isDark ? 'bg-[#18262d] border-[#2b3e48]' : 'bg-slate-100 border-slate-200'
      }`}>
        {[
          { id: 'letters', label: 'Letters', Icon: PenTool, activeClass: 'bg-[#58cc02] text-white shadow-[0_2px_0_#46a302]' },
          { id: 'words', label: 'Words', Icon: BookMarked, activeClass: 'bg-[#0ea5e9] text-white shadow-[0_2px_0_#0284c7]' },
          { id: 'mistakes', label: 'Mistakes', Icon: AlertCircle, activeClass: 'bg-[#ff4b4b] text-white shadow-[0_2px_0_#cc3131]' },
          { id: 'roleplay', label: 'Roleplay', Icon: MessageSquare, activeClass: 'bg-[#1cb0f6] text-white shadow-[0_2px_0_#127aa8]' },
          { id: 'stories', label: 'Stories', Icon: BookOpen, activeClass: 'bg-[#ff9600] text-white shadow-[0_2px_0_#cc7700]' },
          { id: 'matrix', label: 'Matrix', Icon: Globe2, activeClass: 'bg-[#b764f5] text-white shadow-[0_2px_0_#9141cf]' },
        ].map(({ id, label, Icon, activeClass }) => {
          const isActive = subMode === id;
          return (
            <button
              key={id}
              ref={(el) => {
                if (isActive && el && el.parentElement) {
                  el.parentElement.scrollLeft = Math.max(0, el.offsetLeft - el.parentElement.clientWidth / 2 + el.clientWidth / 2);
                }
              }}
              onClick={() => handleSelectMode(id)}
              className={`shrink-0 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl font-black text-[11px] uppercase tracking-wider whitespace-nowrap transition cursor-pointer ${
                isActive ? activeClass : inactiveBtnStyle
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Render Active View */}
      {subMode === 'letters' && (
        <LettersView
          selectedLanguage={selectedLanguage}
          onAwardActivity={handleReward}
          theme={theme}
        />
      )}

      {subMode === 'words' && (
        <WordsBankView
          selectedLanguage={selectedLanguage}
          completedLessons={completedLessons}
          theme={theme}
        />
      )}

      {subMode === 'mistakes' && (
        <MistakesInboxView
          selectedLanguage={selectedLanguage}
          onAwardActivity={handleReward}
          onPracticeHeart={onPracticeHeart}
          onNavigateLearn={onNavigateLearn}
          theme={theme}
        />
      )}

      {subMode === 'roleplay' && (
        <RoleplayView
          selectedLanguage={selectedLanguage}
          onAwardActivity={handleReward}
          theme={theme}
        />
      )}

      {subMode === 'stories' && (
        <Suspense fallback={<div className="py-12 text-center text-xs font-black uppercase text-slate-400">Loading stories...</div>}>
          <CulturalStories
            selectedLanguage={selectedLanguage}
            onEarnRewards={handleReward}
            theme={theme}
          />
        </Suspense>
      )}

      {subMode === 'matrix' && (
        <LanguageMatrixView
          selectedLanguage={selectedLanguage}
          theme={theme}
        />
      )}
    </div>
  );
}
