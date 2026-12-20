import React, { useState, useRef, useEffect } from 'react';
import { Flame, Heart, Zap, Target, ChevronDown, X, Shield } from 'lucide-react';
import { sounds } from '../utils/audio';
import { DESI_LEAGUES } from '../data/innovations';
import { LEADERBOARD_USERS } from '../data/languages';
import CourseFlagIcon from './CourseFlagIcon';
import Mascot from './Mascot';

function formatCountdown(msRemaining) {
  if (!msRemaining || msRemaining <= 0) return '0m 00s';
  const totalSec = Math.max(0, Math.floor(msRemaining / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export default function RightSidebar({
  selectedLanguage,
  onOpenLanguageSelector,
  streak = 3,
  streakFreezes = 1,
  hearts = 5,
  nextHeartAt = null,
  gems = 280,
  totalXP = 350,
  dailyXP = 0,
  dailyGoalXP = 20,
  dailyLessons = 0,
  dailyComboXP = 0,
  onRefillHearts,
  onOpenLeagues,
  onOpenQuests,
  onOpenShop,
  onSelectTab,
  onPracticeHeart,
  equippedOutfit = 'default',
  theme = 'dark'
}) {
  const isDark = theme === 'dark';
  const [activePopover, setActivePopover] = useState(null);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const statsRef = useRef(null);

  const currentLeague = DESI_LEAGUES.slice().reverse().find(l => totalXP >= l.minXp) || DESI_LEAGUES[0];

  const userRank = (() => {
    const scores = [...LEADERBOARD_USERS.map(u => u.xp), totalXP].sort((a, b) => b - a);
    return scores.indexOf(totalXP) + 1;
  })();

  useEffect(() => {
    function handleClickOutside(event) {
      if (statsRef.current && !statsRef.current.contains(event.target)) {
        setActivePopover(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (activePopover !== 'hearts' || hearts >= 5 || !nextHeartAt) return;
    const id = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, [activePopover, hearts, nextHeartAt]);

  const popoverSurface = isDark
    ? 'bg-[#18262d] text-white border-[#38464f]'
    : 'bg-white text-slate-800 border-slate-200';

  const statPillHover = isDark
    ? 'hover:bg-[#18262d] hover:border-[#38464f]'
    : 'hover:bg-slate-100 hover:border-slate-200';

  const quest1Pct = Math.min(100, Math.round((dailyXP / Math.max(1, dailyGoalXP)) * 100));
  const quest2Pct = Math.min(100, Math.round((dailyLessons / 2) * 100));
  const quest3Pct = Math.min(100, Math.round((dailyComboXP / 15) * 100));

  return (
    <aside className="w-full lg:max-[1099px]:w-72 min-[1100px]:w-80 xl:w-80 2xl:w-92 lg:sticky lg:top-16 lg:self-start space-y-3 select-none shrink-0 max-w-full">

      {/* 1. Duolingo Top Stats Row (Desktop Header Replacement) */}
      <div ref={statsRef} className="hidden min-[1100px]:flex items-center justify-between gap-1 px-0.5 py-1 relative">
        {/* Course Flag Selector */}
        <button
          onClick={() => {
            sounds.playPop();
            if (onOpenLanguageSelector) onOpenLanguageSelector();
          }}
          className={`flex items-center gap-1.5 px-2 py-1.5 rounded-2xl transition border-2 border-transparent cursor-pointer min-w-0 shrink ${statPillHover}`}
          title={`Active course: ${selectedLanguage.name} (Click to switch)`}
        >
          <CourseFlagIcon language={selectedLanguage} className="w-6 h-4" emojiClassName="text-xl leading-none" />
          <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
        </button>

        {/* Streak Flame */}
        <div className="relative shrink-0">
          <button
            onClick={() => {
              sounds.playPop();
              setActivePopover(activePopover === 'streak' ? null : 'streak');
            }}
            className={`flex items-center gap-1 px-2 py-1.5 rounded-2xl transition border-2 border-transparent cursor-pointer ${statPillHover}`}
            title={`${streak} Day Streak`}
          >
            <Flame className="w-4 h-4 fill-[#ff9600] text-[#ff9600] shrink-0" />
            <span className="font-black text-xs text-[#ff9600]">{streak}</span>
          </button>

          {activePopover === 'streak' && (
            <div className={`absolute top-full mt-3 right-0 w-72 rounded-2xl border-2 shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95 duration-150 ${popoverSurface}`}>
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-black text-lg flex items-center gap-2">
                  <Flame className="w-5 h-5 fill-[#ff9600] text-[#ff9600]" /> {streak} Day Streak!
                </h3>
                <button onClick={() => setActivePopover(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex justify-between my-4">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => {
                  const todayIdx = (new Date().getDay() + 6) % 7;
                  const isToday = i === todayIdx;
                  const isPast = i < todayIdx;
                  return (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <span className={`text-[10px] font-black ${isToday ? 'text-[#ff9600]' : 'text-slate-400'}`}>{day}</span>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        isToday
                          ? 'bg-[#ff9600] text-white shadow-sm'
                          : isPast
                          ? 'bg-emerald-500 text-white'
                          : isDark ? 'bg-[#20333d] text-slate-500' : 'bg-slate-200 text-slate-400'
                      }`}>
                        {isToday ? '🔥' : isPast ? '✓' : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 px-2.5 py-1.5 rounded-xl mb-2">
                <span className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" /> Streak Freezes Equipped</span>
                <span>{streakFreezes} / 2</span>
              </div>
              <div className={`p-2.5 rounded-xl border text-left mb-2 ${
                streak >= 7
                  ? 'bg-[#ffc800]/15 border-[#ffc800]/40 text-[#ffc800]'
                  : isDark ? 'bg-[#131f24] border-[#2b3e48] text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}>
                <p className="text-[11px] font-black flex items-center gap-1.5">
                  <span>👑</span>
                  <span>{streak >= 7 ? 'Streak Society Member!' : 'Streak Society'}</span>
                </p>
                <p className="text-[10px] font-bold opacity-80 mt-0.5 leading-snug">
                  {streak >= 7
                    ? 'Exclusive streak VIP status unlocked!'
                    : `Reach a 7 day streak (${Math.min(7, streak)}/7) to join the Streak Society!`}
                </p>
              </div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Practice today to extend your streak and keep Sheru roaring!</p>
            </div>
          )}
        </div>

        {/* Gems */}
        <div className="relative shrink-0">
          <button
            onClick={() => {
              sounds.playPop();
              setActivePopover(activePopover === 'gems' ? null : 'gems');
            }}
            className={`flex items-center gap-1 px-2 py-1.5 rounded-2xl transition border-2 border-transparent cursor-pointer ${statPillHover}`}
            title={`${gems} Gems`}
          >
            <span className="text-base">💎</span>
            <span className="font-black text-xs text-[#1cb0f6]">{gems}</span>
          </button>

          {activePopover === 'gems' && (
            <div className={`absolute top-full mt-3 right-0 w-68 rounded-2xl border-2 shadow-2xl p-4 z-50 text-center animate-in fade-in zoom-in-95 duration-150 ${popoverSurface}`}>
              <button onClick={() => setActivePopover(null)} className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
              <div className="text-4xl mb-2">💎</div>
              <h3 className="font-black text-xl mb-1">{gems} Gems</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 font-semibold">Earn gems from lessons, quizzes, and quests. Spend in the Shop for outfits and freezes.</p>
              <button
                onClick={() => {
                  setActivePopover(null);
                  if (onOpenShop) onOpenShop();
                }}
                className="w-full py-2.5 rounded-2xl font-black text-xs uppercase tracking-wider bg-[#58cc02] hover:bg-[#46a302] text-white cursor-pointer"
              >
                VISIT SHOP
              </button>
            </div>
          )}
        </div>

        {/* Hearts Status */}
        <div className="relative shrink-0">
          <button
            onClick={() => {
              sounds.playPop();
              setNowTick(Date.now());
              setActivePopover(activePopover === 'hearts' ? null : 'hearts');
            }}
            className={`flex items-center gap-1 px-2 py-1.5 rounded-2xl transition border-2 border-transparent cursor-pointer ${statPillHover}`}
            title={`${hearts}/5 Hearts`}
          >
            <Heart className="w-4 h-4 fill-[#ff4b4b] text-[#ff4b4b] shrink-0" />
            <span className="font-black text-xs text-[#ff4b4b]">{hearts}</span>
          </button>

          {activePopover === 'hearts' && (
            <div className={`absolute top-full mt-3 right-0 w-68 rounded-2xl border-2 shadow-2xl p-4 z-50 text-center animate-in fade-in zoom-in-95 duration-150 ${popoverSurface}`}>
              <button onClick={() => setActivePopover(null)} className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
              <div className="flex justify-center mb-2">
                <Heart className="w-10 h-10 fill-[#ff4b4b] text-[#ff4b4b]" />
              </div>
              <h3 className="font-black text-lg mb-1">{hearts} / 5 Hearts</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 font-semibold">
                {hearts >= 5
                  ? 'All hearts full! Ready for lessons.'
                  : `Refills 1 heart every 30m • Next in ${formatCountdown(nextHeartAt ? nextHeartAt - nowTick : 0)}`}
              </p>
              {hearts < 5 ? (
                <div className="space-y-2">
                  {onPracticeHeart && (
                    <button
                      onClick={() => {
                        setActivePopover(null);
                        onPracticeHeart();
                      }}
                      className="w-full py-2.5 rounded-2xl font-black text-xs uppercase tracking-wider bg-[#58cc02] hover:bg-[#46a302] text-white cursor-pointer"
                    >
                      PRACTICE (+1 ❤️ FREE)
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setActivePopover(null);
                      onRefillHearts();
                    }}
                    disabled={gems < 20}
                    className="w-full py-2.5 rounded-2xl font-black text-xs uppercase tracking-wider bg-[#1cb0f6] hover:bg-[#1899d6] text-white cursor-pointer disabled:opacity-50"
                  >
                    REFILL FULL HEARTS (20 💎)
                  </button>
                </div>
              ) : (
                <div className="py-2 text-xs font-black uppercase text-[#58cc02] bg-[#58cc02]/10 rounded-xl">
                  FULL HEARTS ✓
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 2. Practice Hub Showcase Card (Authentic Free IndoLingo Features) */}
      <div className={`rounded-3xl p-4 border-2 relative overflow-hidden transition-colors ${
        isDark ? 'bg-[#18262d] border-[#38464f]' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <span className="inline-block px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest text-white bg-gradient-to-r from-[#22d3ee] via-[#a855f7] to-[#ec4899] shadow-sm mb-2">
              100% FREE
            </span>
            <h3 className="font-black text-base text-slate-900 dark:text-white leading-tight">
              Practice with Sheru
            </h3>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              Roleplay, Chai Stories & 9 Indian scripts — free forever.
            </p>
          </div>
          <div className="shrink-0 relative flex items-center justify-center">
            <div className="absolute inset-1 rounded-full bg-gradient-to-br from-purple-500/25 via-cyan-500/20 to-pink-500/25 blur-lg pointer-events-none" />
            <Mascot mood="cheering" size={64} outfit={equippedOutfit} />
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            sounds.playPop();
            if (onSelectTab) onSelectTab('roleplay');
          }}
          className={`w-full mt-3 py-2 rounded-2xl border-2 font-black text-xs uppercase tracking-wider transition active:translate-y-[1px] cursor-pointer ${
            isDark
              ? 'bg-[#131f24] border-[#38464f] text-slate-100 hover:border-[#1cb0f6] hover:text-[#1cb0f6]'
              : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-[#1cb0f6] hover:text-[#0284c7]'
          }`}
        >
          OPEN PRACTICE STUDIO
        </button>
      </div>

      {/* 3. Leaderboard League Card (Live Rank & Total XP) */}
      <div className={`rounded-3xl p-4 border-2 transition-colors ${
        isDark ? 'bg-[#18262d] border-[#38464f]' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <span>{currentLeague.icon}</span>
            <span>{currentLeague.name}</span>
          </h3>
          <button
            onClick={() => {
              sounds.playPop();
              if (onOpenLeagues) onOpenLeagues();
            }}
            className="text-xs font-black text-[#1cb0f6] hover:underline uppercase tracking-wider cursor-pointer"
          >
            VIEW LEAGUE
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${currentLeague.color || 'from-[#38bdf8] via-[#0ea5e9] to-[#6366f1]'} p-0.5 shadow-lg flex items-center justify-center shrink-0`}>
            <div className="w-full h-full rounded-[14px] bg-white/15 backdrop-blur-xs border border-white/25 flex items-center justify-center text-2xl drop-shadow">
              {currentLeague.icon || '🌊'}
            </div>
          </div>

          <div>
            <p className="text-sm font-black text-slate-900 dark:text-white">
              Ranked <span className="text-[#58cc02]">#{userRank}</span> • <span className="text-amber-500">{totalXP} XP</span>
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold mt-0.5">
              {userRank <= 3 ? 'In the Promotion Zone! Keep going!' : 'Top 3 advance to the next league!'}
            </p>
          </div>
        </div>
      </div>

      {/* 4. Live Daily Quests Card (Synced with Settings Daily Goal & Lesson Combos) */}
      <div className={`rounded-3xl p-4 border-2 transition-colors ${
        isDark ? 'bg-[#18262d] border-[#38464f]' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-black text-sm text-slate-900 dark:text-white">Daily Quests</h3>
          <button
            onClick={() => {
              sounds.playPop();
              if (onOpenQuests) onOpenQuests();
            }}
            className="text-xs font-black text-[#1cb0f6] hover:underline uppercase tracking-wider cursor-pointer"
          >
            VIEW ALL
          </button>
        </div>

        <div className="space-y-3">
          {/* Quest 1: Daily XP Goal */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-[#ff9600]/20 flex items-center justify-center text-[#ff9600] shrink-0">
              <Zap className="w-5 h-5 fill-[#ff9600]" />
            </div>
            <div className="flex-1 min-w-0 space-y-1.5">
              <p className="text-xs font-black text-slate-700 dark:text-slate-200 truncate">
                Earn {dailyGoalXP} XP
              </p>
              <div className="relative flex items-center">
                <div className="relative flex-1 bg-slate-200 dark:bg-[#2b3e48] h-4 rounded-full overflow-hidden flex items-center justify-center">
                  <div
                    className="absolute left-0 top-0 bottom-0 bg-[#ffc800] rounded-full transition-all duration-500"
                    style={{ width: `${quest1Pct}%` }}
                  />
                  <span className={`relative z-10 text-[10px] font-black leading-none ${
                    isDark ? 'text-white/90 drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]' : 'text-slate-600'
                  }`}>
                    {Math.min(dailyGoalXP, dailyXP)} / {dailyGoalXP}
                  </span>
                </div>
                <span className="-ml-1.5 text-lg leading-none shrink-0 z-10" title="Reward Chest">
                  {dailyXP >= dailyGoalXP ? '✨' : '🎁'}
                </span>
              </div>
            </div>
          </div>

          {/* Quest 2: Complete 2 lessons today */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-[#58cc02]/20 flex items-center justify-center text-[#58cc02] shrink-0">
              <Target className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div className="flex-1 min-w-0 space-y-1.5">
              <p className="text-xs font-black text-slate-700 dark:text-slate-200 truncate">
                Complete 2 lessons
              </p>
              <div className="relative flex items-center">
                <div className="relative flex-1 bg-slate-200 dark:bg-[#2b3e48] h-4 rounded-full overflow-hidden flex items-center justify-center">
                  <div
                    className="absolute left-0 top-0 bottom-0 bg-[#58cc02] rounded-full transition-all duration-500"
                    style={{ width: `${quest2Pct}%` }}
                  />
                  <span className={`relative z-10 text-[10px] font-black leading-none ${
                    isDark ? 'text-white/90 drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]' : 'text-slate-600'
                  }`}>
                    {Math.min(2, dailyLessons)} / 2
                  </span>
                </div>
                <span className="-ml-1.5 text-lg leading-none shrink-0 z-10" title="Reward Chest">
                  {dailyLessons >= 2 ? '✨' : '🎁'}
                </span>
              </div>
            </div>
          </div>

          {/* Quest 3: Earn 15 Combo Bonus XP */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-[#1cb0f6]/20 flex items-center justify-center text-[#1cb0f6] shrink-0">
              <Zap className="w-5 h-5 fill-[#1cb0f6]" />
            </div>
            <div className="flex-1 min-w-0 space-y-1.5">
              <p className="text-xs font-black text-slate-700 dark:text-slate-200 truncate">
                Earn 15 Combo XP
              </p>
              <div className="relative flex items-center">
                <div className="relative flex-1 bg-slate-200 dark:bg-[#2b3e48] h-4 rounded-full overflow-hidden flex items-center justify-center">
                  <div
                    className="absolute left-0 top-0 bottom-0 bg-[#1cb0f6] rounded-full transition-all duration-500"
                    style={{ width: `${quest3Pct}%` }}
                  />
                  <span className={`relative z-10 text-[10px] font-black leading-none ${
                    isDark ? 'text-white/90 drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]' : 'text-slate-600'
                  }`}>
                    {Math.min(15, dailyComboXP)} / 15
                  </span>
                </div>
                <span className="-ml-1.5 text-lg leading-none shrink-0 z-10" title="Reward Chest">
                  {dailyComboXP >= 15 ? '✨' : '🎁'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Functional Quick Studio Shortcuts */}
      <footer className="pt-0.5 text-center text-[9.5px] font-black uppercase tracking-wide text-slate-500 flex flex-wrap sm:flex-nowrap items-center justify-center gap-x-1.5 gap-y-1 leading-relaxed whitespace-nowrap">
        <button type="button" onClick={() => onSelectTab?.('letters')} className="hover:text-[#1cb0f6] cursor-pointer">LETTERS</button>
        <span>·</span>
        <button type="button" onClick={() => onSelectTab?.('words')} className="hover:text-[#0ea5e9] cursor-pointer">WORDS</button>
        <span>·</span>
        <button type="button" onClick={() => onSelectTab?.('mistakes')} className="hover:text-rose-400 cursor-pointer">MISTAKES</button>
        <span>·</span>
        <button type="button" onClick={() => onSelectTab?.('roleplay')} className="hover:text-cyan-400 cursor-pointer">ROLEPLAY</button>
        <span>·</span>
        <button type="button" onClick={() => onSelectTab?.('stories')} className="hover:text-amber-400 cursor-pointer">STORIES</button>
      </footer>

    </aside>
  );
}
