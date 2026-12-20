import React, { useState, useRef, useEffect } from 'react';
import { Flame, Heart, Sun, Moon, Settings, X, Smartphone, Shield } from 'lucide-react';
import { sounds } from '../utils/audio';
import CourseFlagIcon from './CourseFlagIcon';

function formatCountdown(msRemaining) {
  if (!msRemaining || msRemaining <= 0) return '0m 00s';
  const totalSec = Math.max(0, Math.floor(msRemaining / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export default function Header({
  selectedLanguage,
  allLanguages = [],
  onSelectLanguage,
  onOpenLanguageSelector,
  streak = 3,
  streakFreezes = 1,
  gems = 240,
  hearts = 5,
  nextHeartAt = null,
  completedLessonsCount = 0,
  onRefillHearts,
  onPracticeHeart,
  showTransliteration,
  onToggleTransliteration,
  activeTab = 'learn',
  onSelectTab,
  theme = 'light',
  onToggleTheme,
  onOpenSettings,
  onOpenInstallModal,
  className = ''
}) {
  const isDark = theme === 'dark';
  const [activePopover, setActivePopover] = useState(null);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const headerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setActivePopover(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (activePopover !== 'hearts' || hearts >= 5 || !nextHeartAt) return;
    const id = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, [activePopover, hearts, nextHeartAt]);

  const popoverSurface = isDark
    ? 'bg-[#18262d] border-[#38464f] text-white'
    : 'bg-white border-slate-200 text-slate-800';

  return (
    <header ref={headerRef} className={`sticky top-0 z-30 backdrop-blur border-b transition-colors select-none w-full max-w-full ${
      isDark ? 'bg-[#131f24]/95 border-[#202f36] text-white' : 'bg-white/95 border-slate-200 text-slate-800'
    } ${className}`}>

      {/* 1. DUOLINGO TOP COURSE TABS (GERMAN / CHESS / ENGLISH MATCH) */}
      <div className={`w-full border-b px-3 sm:px-4 xl:px-5 pt-2 pb-1 flex items-center justify-between gap-2 xl:gap-3 transition-colors ${
        isDark ? 'bg-[#0a1217] border-[#202f36]' : 'bg-slate-50 border-slate-200'
      }`}>
        <div className="overflow-x-auto no-scrollbar flex items-center gap-4 sm:gap-5 min-[1240px]:gap-6 pr-6 lg:pr-0 [mask-image:linear-gradient(to_right,black_88%,transparent)] lg:[mask-image:none] text-[11px] min-[1240px]:text-xs font-black uppercase tracking-wider overscroll-contain min-w-0 flex-1">
          {allLanguages && allLanguages.length > 0 ? (
            allLanguages.map((lang) => {
              const isSelected = lang.id === selectedLanguage.id;
              return (
                <button
                  key={lang.id}
                  onClick={() => {
                    sounds.playPop();
                    if (onSelectLanguage) onSelectLanguage(lang);
                  }}
                  className={`pb-1.5 whitespace-nowrap transition-all cursor-pointer shrink-0 border-b-2 ${
                    isSelected
                      ? isDark
                        ? 'border-white text-white font-black'
                        : 'border-emerald-500 text-emerald-700 font-black'
                      : isDark
                      ? 'border-transparent text-slate-400 hover:text-slate-200 font-bold'
                      : 'border-transparent text-slate-500 hover:text-slate-900 font-bold'
                  }`}
                >
                  {lang.name.toUpperCase()}
                </button>
              );
            })
          ) : (
            <span className="font-black pb-1.5">{selectedLanguage.name.toUpperCase()}</span>
          )}
        </div>

        {/* Always-accessible Desktop Learn Controls (Phonetics, Install App, Theme, Settings) */}
        {activeTab === 'learn' && (
          <div className="hidden min-[1100px]:flex items-center gap-1.5 shrink-0 pb-1">
            <button
              onClick={onToggleTransliteration}
              className={`flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-black border transition-colors cursor-pointer shrink-0 ${
                showTransliteration
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800'
                  : 'bg-white text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
              }`}
              title="Toggle English phonetic transliteration"
            >
              <span>Aa/{selectedLanguage?.firstChar || selectedLanguage?.alphabet?.[0]?.char || 'अ'}</span>
              <span className="text-[10px] px-1 rounded bg-emerald-200/60 dark:bg-emerald-800/60 text-emerald-800 dark:text-emerald-200 uppercase">
                {showTransliteration ? 'ON' : 'OFF'}
              </span>
            </button>

            {onOpenInstallModal && (
              <button
                onClick={() => {
                  sounds.playPop();
                  onOpenInstallModal();
                }}
                className="p-1.5 rounded-xl border text-xs font-black transition cursor-pointer bg-emerald-500/15 border-emerald-500/40 text-emerald-500 hover:bg-emerald-500 hover:text-white shrink-0"
                title="Install IndoLingo App on Android / iOS (₹0 Free)"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              onClick={() => {
                sounds.playPop();
                onToggleTheme();
              }}
              className={`p-1.5 rounded-xl border transition-all cursor-pointer flex items-center justify-center shrink-0 ${
                isDark
                  ? 'border-slate-700 bg-slate-800 text-amber-300 hover:bg-slate-700 hover:border-amber-400'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
              title={`Switch to ${isDark ? 'Light' : 'Dark'} Theme`}
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={() => {
                sounds.playPop();
                onOpenSettings();
              }}
              className={`p-1.5 rounded-xl border transition cursor-pointer flex items-center justify-center shrink-0 ${
                isDark
                  ? 'border-slate-700 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
              title="Settings & Audio"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* 2. DUOLINGO SINGLE-ROW TOP STATS BAR (Flag+Score | 🔥 Streak | 💎 Gems | ❤️ Hearts | Quick Toggles) */}
      <div className={`max-w-7xl mx-auto flex items-center justify-between gap-2 px-3 py-2 sm:px-5 w-full ${activeTab === 'learn' ? 'min-[1100px]:hidden' : ''}`}>

        {/* Left: Course Flag + Level/Score (Matches Duolingo 🇩🇪 12) */}
        <button
          onClick={() => {
            sounds.playPop();
            onOpenLanguageSelector();
          }}
          className={`flex items-center gap-1.5 px-1.5 py-1 rounded-xl transition cursor-pointer shrink-0 ${
            isDark ? 'hover:bg-[#18262d]' : 'hover:bg-slate-100'
          }`}
          title={`Switch Course (${selectedLanguage?.name || 'Course'})`}
        >
          <CourseFlagIcon language={selectedLanguage} className="w-6 h-4 rounded-[4px]" emojiClassName="text-lg leading-none" />
          <span className="text-sm font-black text-slate-900 dark:text-white tracking-tight">
            {Math.max(1, completedLessonsCount || 0)}
          </span>
          <span className="hidden sm:inline text-xs font-extrabold text-slate-400">
            • {selectedLanguage?.name}
          </span>
        </button>

        {/* Center: Clean Borderless Duolingo Stat Indicators */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          {/* Streak Flame */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                setActivePopover(activePopover === 'streak' ? null : 'streak');
              }}
              className={`flex items-center gap-1 font-black text-[#ff9600] px-1.5 py-1 rounded-xl cursor-pointer transition ${
                isDark ? 'hover:bg-[#18262d]' : 'hover:bg-orange-50'
              }`}
              title={`${streak} Day Streak!`}
            >
              <Flame className="w-4 h-4 sm:w-5 sm:h-5 fill-[#ff9600] text-[#ff9600] shrink-0" />
              <span className="text-sm font-black">{streak}</span>
            </button>

            {activePopover === 'streak' && (
              <div className={`absolute top-full mt-2.5 left-1/2 -translate-x-1/2 w-64 max-w-[calc(100vw-1.5rem)] rounded-2xl border-2 shadow-2xl p-4 z-50 ${popoverSurface}`}>
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-black text-base flex items-center gap-2">
                    <Flame className="w-5 h-5 fill-[#ff9600] text-[#ff9600]" /> {streak} Day Streak!
                  </h3>
                  <button onClick={(e) => { e.stopPropagation(); setActivePopover(null); }} className="text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex justify-between my-3.5">
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => {
                    const todayIdx = (new Date().getDay() + 6) % 7;
                    const isToday = i === todayIdx;
                    const isPast = i < todayIdx;
                    return (
                      <div key={i} className="flex flex-col items-center gap-1">
                        <span className={`text-[10px] font-black ${isToday ? 'text-[#ff9600]' : 'text-slate-400'}`}>
                          {day}
                        </span>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                          isToday
                            ? 'bg-[#ff9600] text-white shadow-sm'
                            : isPast
                            ? 'bg-[#58cc02] text-white'
                            : isDark ? 'bg-[#20333d] text-slate-500' : 'bg-slate-200 text-slate-400'
                        }`}>
                          {isToday ? '🔥' : isPast ? '✓' : ''}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between text-xs font-bold text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 px-2.5 py-1.5 rounded-xl mb-2">
                  <span className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" /> Streak Freezes</span>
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
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Complete a lesson today to extend your streak!</p>
              </div>
            )}
          </div>

          {/* Gems */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                setActivePopover(activePopover === 'gems' ? null : 'gems');
              }}
              className={`flex items-center gap-1 font-black text-[#1cb0f6] px-1.5 py-1 rounded-xl cursor-pointer transition ${
                isDark ? 'hover:bg-[#18262d]' : 'hover:bg-sky-50'
              }`}
              title={`${gems} Gems (Click to open Shop)`}
            >
              <span className="text-sm sm:text-base leading-none">💎</span>
              <span className="text-sm font-black">{gems}</span>
            </button>

            {activePopover === 'gems' && (
              <div className={`absolute top-full mt-2.5 left-1/2 -translate-x-1/2 w-64 max-w-[calc(100vw-1.5rem)] rounded-2xl border-2 shadow-2xl p-4 z-50 text-center ${popoverSurface}`}>
                <button onClick={(e) => { e.stopPropagation(); setActivePopover(null); }} className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
                <div className="text-4xl mb-2">💎</div>
                <h3 className="font-black text-xl mb-1">{gems} Gems</h3>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-4">Buy Heart Refills, Streak Freezes &amp; Sheru outfits</p>
                <button
                  onClick={() => { setActivePopover(null); onSelectTab('shop'); }}
                  className="w-full py-2.5 rounded-2xl font-black text-xs text-white uppercase tracking-wider btn-duo-green cursor-pointer"
                >
                  GO TO SHOP
                </button>
              </div>
            )}
          </div>

          {/* Hearts Status */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                setNowTick(Date.now());
                setActivePopover(activePopover === 'hearts' ? null : 'hearts');
              }}
              className={`flex items-center gap-1 font-black text-[#ff4b4b] px-1.5 py-1 rounded-xl cursor-pointer transition ${
                isDark ? 'hover:bg-[#18262d]' : 'hover:bg-rose-50'
              }`}
              title={`${hearts}/5 Hearts`}
            >
              <Heart className="w-4 h-4 sm:w-5 sm:h-5 fill-[#ff4b4b] text-[#ff4b4b] shrink-0" />
              <span className="text-sm font-black">{hearts}</span>
            </button>

            {activePopover === 'hearts' && (
              <div className={`absolute top-full mt-2.5 right-0 w-64 max-w-[calc(100vw-1.5rem)] rounded-2xl border-2 shadow-2xl p-4 z-50 text-center ${popoverSurface}`}>
                <button onClick={(e) => { e.stopPropagation(); setActivePopover(null); }} className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
                <div className="flex justify-center mb-2">
                  <Heart className="w-10 h-10 fill-[#ff4b4b] text-[#ff4b4b]" />
                </div>
                <h3 className="font-black text-xl mb-1">{hearts} / 5 Hearts</h3>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">Refills 1 heart every 30 minutes</p>
                <p className="text-xs font-bold text-[#ff4b4b] mb-4">
                  {hearts >= 5 ? 'All hearts are full!' : `Next heart in ${formatCountdown(nextHeartAt ? nextHeartAt - nowTick : 0)}`}
                </p>
                {hearts < 5 ? (
                  <div className="space-y-2">
                    {onPracticeHeart && (
                      <button
                        onClick={() => {
                          setActivePopover(null);
                          onPracticeHeart();
                        }}
                        className="w-full py-2.5 rounded-2xl font-black text-xs uppercase tracking-wider btn-duo-green text-white cursor-pointer"
                      >
                        PRACTICE (+1 ❤️ FREE)
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setActivePopover(null);
                        if (onRefillHearts && gems >= 20) {
                          onRefillHearts();
                        } else {
                          onSelectTab('shop');
                        }
                      }}
                      className="w-full py-2.5 rounded-2xl font-black text-xs text-white uppercase tracking-wider btn-duo-blue cursor-pointer"
                    >
                      {gems >= 20 ? 'REFILL NOW (20 💎)' : 'GET GEMS IN SHOP 🛒'}
                    </button>
                  </div>
                ) : (
                  <div className="py-2 text-xs font-black uppercase tracking-wider text-[#58cc02] bg-[#58cc02]/10 rounded-xl">
                    Ready to Learn ✓
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Compact Utility Icons (Phonetics, Theme, App, Settings) */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            onClick={onToggleTransliteration}
            className={`px-2 py-1 rounded-xl text-[11px] font-black border transition-colors cursor-pointer shrink-0 ${
              showTransliteration
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/40'
                : isDark
                ? 'bg-[#18262d] text-slate-400 border-[#2b3e48]'
                : 'bg-slate-100 text-slate-500 border-slate-200'
            }`}
            title="Toggle English phonetic transliteration"
          >
            Aa/{selectedLanguage?.firstChar || selectedLanguage?.alphabet?.[0]?.char || 'अ'}
          </button>

          {onOpenInstallModal && (
            <button
              onClick={() => {
                sounds.playPop();
                onOpenInstallModal();
              }}
              className="hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-xl border text-xs font-black transition cursor-pointer bg-emerald-500/15 border-emerald-500/40 text-emerald-500 hover:bg-emerald-500 hover:text-white shrink-0"
              title="Install IndoLingo App on Android / iOS (₹0 Free)"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={() => {
              sounds.playPop();
              onToggleTheme();
            }}
            className={`p-1.5 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 ${
              isDark
                ? 'text-amber-300 hover:bg-[#18262d]'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
            title={`Switch to ${isDark ? 'Light' : 'Dark'} Theme`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={() => {
              sounds.playPop();
              onOpenSettings();
            }}
            className={`hidden sm:flex p-1.5 rounded-xl transition cursor-pointer items-center justify-center shrink-0 ${
              isDark
                ? 'text-slate-300 hover:text-white hover:bg-[#18262d]'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
            title="Settings & Audio"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

      </div>
    </header>
  );
}
