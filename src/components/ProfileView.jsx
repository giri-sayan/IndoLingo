import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Share2, X, Check, Sparkles, MessageCircle } from 'lucide-react';
import Mascot from './Mascot';
import CourseFlagIcon from './CourseFlagIcon';
import { DESI_LEAGUES } from '../data/innovations';
import { sounds } from '../utils/audio';

const ProfileView = ({ streak, totalXP = 350, gems = 280, completedLessonsCount, selectedLanguage, equippedOutfit, theme }) => {
  const isDark = theme === 'dark';
  const [showShareModal, setShowShareModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!showShareModal) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setShowShareModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showShareModal]);

  const currentLeague = DESI_LEAGUES.slice().reverse().find(l => totalXP >= l.minXp) || DESI_LEAGUES[0];

  const flawlessCount = Number(localStorage.getItem('bhasha_flawless') || 0);
  const completed = (() => {
    try { return JSON.parse(localStorage.getItem('bhasha_completed') || '{}'); } catch { return {}; }
  })();
  const distinctCoursePrefixes = new Set(Object.keys(completed).map(k => k.split('-')[0]).filter(p => p && !p.startsWith('chest')));
  const activeCoursesCount = Math.max(1, distinctCoursePrefixes.size);

  const currentHour = new Date().getHours();
  const isEarly = (currentHour < 9 && completedLessonsCount > 0) ? 1 : 0;
  const isNight = (currentHour >= 22 && completedLessonsCount > 0) ? 1 : 0;
  const isWeekend = ([0, 6].includes(new Date().getDay()) && completedLessonsCount > 0) ? 1 : 0;

  const langKey = selectedLanguage?.id || 'hindi';

  const achievements = [
    { id: 'wildfire', title: 'Wildfire', description: 'Reach a 3 day streak', icon: '🔥', current: streak, max: 3, levels: [3, 7, 14, 30, 50, 100, 365] },
    { id: 'xp_scholar', title: 'XP Scholar', description: 'Earn 500 Total XP', icon: '⚡', current: totalXP, max: 500, levels: [100, 500, 1000, 5000] },
    { id: 'words', title: 'Word Collector', description: 'Master 8 vocabulary sets', icon: '📚', current: completedLessonsCount * 8, max: 8, levels: [8, 40, 80, 200, 400] },
    { id: 'flawless', title: 'Flawless Finisher', description: 'Complete a lesson with no mistakes', icon: '✨', current: flawlessCount, max: 1, levels: [1, 5, 10] },
    { id: 'early', title: 'Early Bird', description: 'Complete a lesson before 9am', icon: '🌅', current: isEarly, max: 1, levels: [1, 5] },
    { id: 'night', title: 'Night Owl', description: 'Complete a lesson after 10pm', icon: '🦉', current: isNight, max: 1, levels: [1, 5] },
    { id: 'weekend', title: 'Weekend Warrior', description: 'Complete a lesson on the weekend', icon: '⚔️', current: isWeekend, max: 1, levels: [1, 5] },
    { id: 'polyglot', title: 'Polyglot Explorer', description: 'Practice across multiple Indian languages', icon: '🌍', current: activeCoursesCount, max: 2, levels: [2, 3, 5, 9] },
    { id: `master_${langKey}`, title: `${selectedLanguage?.name || 'Language'} Champion`, description: `Finish lessons in ${selectedLanguage?.name || 'language'}`, icon: '🏆', current: completedLessonsCount, max: 8, levels: [1, 4, 8, 25] },
  ];

  return (
    <div className={`max-w-4xl mx-auto px-4 pt-3 pb-16 md:p-8 ${isDark ? 'text-white' : 'text-slate-700'}`}>
      <div className={`relative mb-6 rounded-2xl overflow-hidden border-2 ${isDark ? 'border-[#2b3e48] bg-[#18262d]' : 'border-slate-200 bg-white'}`}>
        <div className={`h-20 sm:h-24 relative ${isDark ? 'bg-gradient-to-r from-[#1c333f] via-[#1f3b4a] to-[#1a303c]' : 'bg-gradient-to-r from-[#d7f5c9] via-[#cdeefb] to-[#e6f7d9]'}`}>
          <div className="absolute right-4 top-3 text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-black/20 text-white backdrop-blur-xs">
            {currentLeague.name}
          </div>
        </div>
        <div className="px-4 sm:px-6 pb-5 pt-10 relative">
          <div className={`absolute -top-11 left-4 sm:left-6 w-20 h-20 rounded-2xl border-2 flex items-center justify-center overflow-hidden shadow-sm ${
            isDark ? 'border-[#2b3e48] bg-[#131f24]' : 'border-white bg-slate-50'
          }`}>
            <Mascot mood="happy" size={68} outfit={equippedOutfit} />
          </div>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight">
                IndoLingo Learner
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 font-bold mt-0.5">
                Learning {selectedLanguage?.name || 'Hindi'} • {selectedLanguage?.nativeName}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  sounds.playPop();
                  setShowShareModal(true);
                }}
                className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-[#1cb0f6] hover:bg-[#1899d6] text-white font-black text-xs uppercase tracking-wider shadow-[0_4px_0_#127aa8] active:translate-y-0.5 active:shadow-[0_2px_0_#127aa8] transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                <span>SHARE PROGRESS</span>
              </button>
            </div>
          </div>

          <div className={`grid grid-cols-3 gap-2 mt-4 pt-4 border-t ${isDark ? 'border-[#2b3e48]' : 'border-slate-100'}`}>
            <div>
              <p className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-none">{activeCoursesCount}</p>
              <p className="text-[11px] font-bold text-slate-400 mt-1">{activeCoursesCount === 1 ? 'Course' : 'Courses'}</p>
            </div>
            <div>
              <p className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-none">{completedLessonsCount}</p>
              <p className="text-[11px] font-bold text-slate-400 mt-1">Lessons Done</p>
            </div>
            <div>
              <p className="text-base sm:text-lg font-black text-[#1cb0f6] leading-none">{gems} 💎</p>
              <p className="text-[11px] font-bold text-slate-400 mt-1">Total Gems</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h2 className="text-base sm:text-lg font-black mb-3 tracking-tight">Overview</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className={`p-3.5 rounded-2xl border-2 flex items-center gap-3 ${isDark ? 'border-[#2b3e48] bg-[#18262d]' : 'border-slate-200 bg-white'}`}>
            <span className="text-2xl shrink-0">🔥</span>
            <div className="min-w-0">
              <p className="font-black text-lg leading-tight">{streak}</p>
              <p className={`text-xs font-bold truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Day streak</p>
            </div>
          </div>
          <div className={`p-3.5 rounded-2xl border-2 flex items-center gap-3 ${isDark ? 'border-[#2b3e48] bg-[#18262d]' : 'border-slate-200 bg-white'}`}>
            <span className="text-2xl shrink-0">⚡</span>
            <div className="min-w-0">
              <p className="font-black text-lg leading-tight">{totalXP}</p>
              <p className={`text-xs font-bold truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Total XP</p>
            </div>
          </div>
          <div className={`p-3.5 rounded-2xl border-2 flex items-center gap-3 ${isDark ? 'border-[#2b3e48] bg-[#18262d]' : 'border-slate-200 bg-white'}`}>
            <span className="text-2xl shrink-0">{currentLeague.icon || '💎'}</span>
            <div className="min-w-0">
              <p className="font-black text-lg leading-tight truncate">{currentLeague.name?.replace(/\s*League$/i, '')}</p>
              <p className={`text-xs font-bold truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>League</p>
            </div>
          </div>
          <div className={`p-3.5 rounded-2xl border-2 flex items-center gap-3 ${isDark ? 'border-[#2b3e48] bg-[#18262d]' : 'border-slate-200 bg-white'}`}>
            <span className="text-2xl shrink-0">✨</span>
            <div className="min-w-0">
              <p className="font-black text-lg leading-tight">{flawlessCount}</p>
              <p className={`text-xs font-bold truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Flawless</p>
            </div>
          </div>
        </div>
      </div>

      {/* Friend Streaks Row (frame_039s match) */}
      <div className="mb-6">
        <h2 className="text-base sm:text-lg font-black mb-3 tracking-tight">Friend Streaks</h2>
        <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar py-1">
          <div className="flex flex-col items-center gap-1 shrink-0">
            <div className="relative w-12 h-12 rounded-full bg-indigo-500/20 border-2 border-indigo-400 flex items-center justify-center text-2xl">
              🧑‍🎓
              <span className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#ff9600] text-[9px] flex items-center justify-center border-2 ${isDark ? 'border-[#131f24]' : 'border-white'}`}>🔥</span>
            </div>
            <span className="text-[10px] font-bold text-slate-400">Vikram</span>
          </div>
          {[0, 1, 2, 3].map((slot) => (
            <button
              key={slot}
              type="button"
              onClick={() => {
                sounds.playPop();
                setShowShareModal(true);
              }}
              aria-label="Add friend streak"
              className={`flex flex-col items-center gap-1 shrink-0 cursor-pointer group`}
            >
              <div className={`w-12 h-12 rounded-full border-2 border-dashed flex items-center justify-center text-xl font-black transition ${
                isDark
                  ? 'border-[#38464f] text-slate-500 group-hover:border-[#1cb0f6] group-hover:text-[#1cb0f6]'
                  : 'border-slate-300 text-slate-400 group-hover:border-[#1cb0f6] group-hover:text-[#1cb0f6]'
              }`}>
                +
              </div>
              <span className="text-[10px] font-bold text-slate-400 opacity-0">Add</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <h2 className="text-base sm:text-lg font-black mb-3 tracking-tight">Active Course</h2>
        <div className={`p-4 rounded-2xl border-2 flex items-center justify-between ${isDark ? 'border-[#2b3e48] bg-[#18262d]' : 'border-slate-200 bg-white'}`}>
          <div className="flex items-center gap-3.5">
            <CourseFlagIcon language={selectedLanguage} className="w-9 h-6" emojiClassName="text-3xl leading-none" />
            <div>
              <h3 className="font-black text-base">{selectedLanguage?.name || 'Hindi'}</h3>
              <p className={`text-xs font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{selectedLanguage?.family || 'Indian Language'}</p>
            </div>
          </div>
          <div className="text-right">
            <span className="font-black text-sm text-[#58cc02]">{totalXP} XP</span>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-base sm:text-lg font-black mb-3 tracking-tight">Achievements</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {achievements.map((ach) => {
            const isUnlocked = ach.current > 0;
            const currentLevelIndex = ach.levels.findIndex(l => l > ach.current);
            const level = currentLevelIndex === -1 ? ach.levels.length : currentLevelIndex;
            const nextMilestone = ach.levels.find(l => l > ach.current) || ach.levels[ach.levels.length - 1] || ach.max;
            const cappedCurrent = Math.min(nextMilestone, ach.current);
            const progress = Math.min(100, Math.max(0, (cappedCurrent / Math.max(1, nextMilestone)) * 100));

            return (
              <div key={ach.id} className={`p-4 rounded-2xl border-2 flex items-center gap-3.5 ${isDark ? 'border-[#2b3e48] bg-[#18262d]' : 'border-slate-200 bg-white'} ${!isUnlocked ? 'opacity-65' : ''}`}>
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl bg-slate-100 dark:bg-[#20333d] border-2 shrink-0 ${isUnlocked ? 'border-[#ffc800]' : 'border-transparent'}`}>
                  {ach.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center gap-2 mb-1">
                    <h3 className="font-black text-sm truncate">{ach.title}</h3>
                    <span className={`text-[11px] font-black px-2 py-0.5 rounded-full shrink-0 ${isUnlocked ? 'bg-[#ffc800] text-amber-950' : 'bg-slate-200 dark:bg-[#20333d] text-slate-400'}`}>
                      LVL {level}
                    </span>
                  </div>
                  <p className={`text-xs font-semibold mb-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{ach.description}</p>
                  <div className="w-full bg-slate-200 dark:bg-[#131f24] rounded-full h-2.5 overflow-hidden">
                    <div className="bg-gradient-to-r from-[#ffc800] to-[#ff9600] h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                  </div>
                  <div className={`text-[11px] mt-1 text-right font-extrabold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    {cappedCurrent} / {nextMilestone}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Shareable Desi Milestone Card Modal */}
      {showShareModal && (() => {
        const shareModal = (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Share your achievement"
            onClick={() => setShowShareModal(false)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`border-2 rounded-3xl p-6 sm:p-8 max-w-md w-full max-h-[90vh] overflow-y-auto no-scrollbar shadow-2xl relative space-y-5 ${
                isDark ? 'bg-[#18262d] border-[#38464f] text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <div className={`flex items-center justify-between pb-3 border-b ${isDark ? 'border-[#2b3e48]' : 'border-slate-200'}`}>
                <span className="text-xs font-black uppercase tracking-wider text-emerald-500 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> Share Your Achievement
                </span>
                <button
                  onClick={() => setShowShareModal(false)}
                  aria-label="Close share modal"
                  title="Close Share Modal"
                  className="p-1 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className={`rounded-3xl p-6 border-2 border-emerald-500/40 text-center space-y-4 shadow-xl relative overflow-hidden ${
                isDark ? 'bg-gradient-to-b from-[#20333d] to-[#131f24]' : 'bg-gradient-to-b from-emerald-50 to-white'
              }`}>
                <div className="absolute top-3 right-3 opacity-80 select-none">
                  <CourseFlagIcon language={selectedLanguage} className="w-7 h-5" emojiClassName="text-2xl leading-none" />
                </div>

              <div className="flex justify-center">
                <Mascot mood="cheering" size={105} outfit={equippedOutfit} />
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 px-3 py-1 rounded-full">
                  IndoLingo Polyglot
                </span>
                <h3 className="text-xl font-black text-slate-900 dark:text-white mt-2">
                  Learning {selectedLanguage?.name || 'Indian Languages'}!
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-300 font-semibold">
                  "{selectedLanguage?.name || 'Indian Languages'} Explorer • {selectedLanguage?.nativeName || 'भारत'}"
                </p>
              </div>

              <div className={`grid grid-cols-3 gap-2 pt-2 border-t ${isDark ? 'border-[#2b3e48]' : 'border-slate-200'}`}>
                <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-[#18262d] border-[#38464f]' : 'bg-white border-slate-200'}`}>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Streak</p>
                  <p className="text-base font-black text-[#ff9600]">🔥 {streak} Days</p>
                </div>
                <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-[#18262d] border-[#38464f]' : 'bg-white border-slate-200'}`}>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Total XP</p>
                  <p className="text-base font-black text-amber-500">⚡ {totalXP}</p>
                </div>
                <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-[#18262d] border-[#38464f]' : 'bg-white border-slate-200'}`}>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Lessons</p>
                  <p className="text-base font-black text-emerald-500">✓ {completedLessonsCount}</p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                onClick={() => {
                  sounds.playPop();
                  const shareText = `I am on a ${streak}-day streak (${totalXP} XP) learning ${selectedLanguage?.name} (${selectedLanguage?.nativeName}) on IndoLingo! 🇮🇳✨`;
                  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`, '_blank');
                }}
                className="w-full py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-md transition"
              >
                <MessageCircle className="w-4 h-4 fill-white" /> Share on WhatsApp
              </button>

              <button
                onClick={() => {
                  sounds.playPop();
                  try {
                    if (navigator?.clipboard?.writeText) {
                      navigator.clipboard.writeText(`I'm learning ${selectedLanguage?.name} on IndoLingo! ${streak}-day streak, ${totalXP} XP 🔥`);
                    }
                  } catch {}
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 2000);
                }}
                className={`w-full py-3 rounded-2xl border-2 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition ${
                  isDark
                    ? 'border-[#38464f] hover:border-slate-300 text-slate-200'
                    : 'border-slate-200 hover:border-slate-400 text-slate-700'
                }`}
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                <span>{copiedLink ? 'Copied to Clipboard!' : 'Copy Brag Message'}</span>
              </button>
            </div>
          </div>
        </div>
        );

        return typeof document !== 'undefined' ? createPortal(shareModal, document.body) : shareModal;
      })()}
    </div>
  );
};

export default ProfileView;
