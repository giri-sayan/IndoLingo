import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LessonPath from './components/LessonPath';
import RightSidebar from './components/RightSidebar';
import LessonModal from './components/LessonModal';
import GuidebookModal from './components/GuidebookModal';
import LanguageSelectorModal from './components/LanguageSelectorModal';
import SettingsModal from './components/SettingsModal';
import InstallAppModal from './components/InstallAppModal';
import { INDIAN_LANGUAGES_META, getCourseMeta, loadCourse } from './data/coursesMeta';
import { sounds } from './utils/audio';

const AksharaTrainer = lazy(() => import('./components/AksharaTrainer'));
const Leaderboard = lazy(() => import('./components/Leaderboard'));
const QuestsView = lazy(() => import('./components/QuestsView'));
const ShopView = lazy(() => import('./components/ShopView'));
const ProfileView = lazy(() => import('./components/ProfileView'));

const HEART_REGEN_MS = 30 * 60 * 1000; // 1 heart every 30 minutes

function getTodayKey() {
  return new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local timezone
}

function getYesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toLocaleDateString('en-CA');
}

function resolveInitialStreakAndFreezes() {
  const savedStreak = Number(localStorage.getItem('bhasha_streak') || 3);
  const savedFreezesRaw = localStorage.getItem('bhasha_streak_freezes');
  const savedFreezes = savedFreezesRaw !== null && !Number.isNaN(Number(savedFreezesRaw)) ? Number(savedFreezesRaw) : 1;
  const lastActive = localStorage.getItem('bhasha_last_active_date');
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  if (!lastActive || lastActive === today || lastActive === yesterday) {
    return { initialStreak: savedStreak, initialFreezes: savedFreezes };
  }
  if (savedFreezes > 0) {
    const remainingFreezes = savedFreezes - 1;
    localStorage.setItem('bhasha_streak_freezes', String(remainingFreezes));
    localStorage.setItem('bhasha_last_active_date', yesterday);
    return { initialStreak: savedStreak, initialFreezes: remainingFreezes };
  }
  return { initialStreak: 0, initialFreezes: 0 };
}

const VALID_TABS = [
  'learn', 'letters', 'words', 'practice', 'akshara', 'mistakes',
  'roleplay', 'matrix', 'leaderboard', 'quests', 'shop', 'profile', 'stories'
];

function ViewLoader() {
  return (
    <div className="max-w-4xl mx-auto py-16 flex flex-col items-center justify-center gap-3 text-slate-400">
      <div className="w-10 h-10 rounded-full border-4 border-emerald-500/30 border-t-emerald-500 animate-spin" />
      <p className="text-xs font-black uppercase tracking-wider">Loading studio...</p>
    </div>
  );
}

export default function App() {
  // Theme mode: 'system' | 'light' | 'dark' (resolved live to 'light' | 'dark')
  const [themeMode, setThemeMode] = useState(() => {
    const saved = localStorage.getItem('bhasha_theme');
    return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'dark';
  });
  const [systemPrefersDark, setSystemPrefersDark] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setSystemPrefersDark(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);
  const theme = themeMode === 'system' ? (systemPrefersDark ? 'dark' : 'light') : themeMode;

  // Selected Indian language ID (lazy-loaded full course data)
  const [selectedLangId, setSelectedLangId] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const langParam = params.get('lang');
      if (langParam) {
        const found = INDIAN_LANGUAGES_META.find(l => l.id.toLowerCase() === langParam.toLowerCase());
        if (found) return found.id;
      }
    }
    const saved = localStorage.getItem('bhasha_lang');
    if (saved && INDIAN_LANGUAGES_META.some(l => l.id === saved)) {
      return saved;
    }
    return 'hindi';
  });

  const [courseMap, setCourseMap] = useState({});
  const selectedMeta = getCourseMeta(selectedLangId);
  const activeCourse = courseMap[selectedLangId] || null;
  const isCourseLoading = !activeCourse;
  const selectedLanguage = activeCourse || { ...selectedMeta, units: [], alphabet: [] };

  // Navigation tab
  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam && VALID_TABS.includes(tabParam)) {
        return tabParam;
      }
    }
    return 'learn';
  });

  // Completed lessons persistence
  const [completedLessons, setCompletedLessons] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bhasha_completed') || '{}');
    } catch {
      return {};
    }
  });

  const completedLessonsCount = Object.keys(completedLessons).filter(k => !k.startsWith('chest_')).length;

  // Real XP, Streak & Freeze, Daily Goal, Gems, and Hearts states
  const [totalXP, setTotalXP] = useState(() => {
    const saved = localStorage.getItem('bhasha_xp');
    if (saved !== null && !Number.isNaN(Number(saved))) {
      return Number(saved);
    }
    try {
      const completed = JSON.parse(localStorage.getItem('bhasha_completed') || '{}');
      const count = Object.keys(completed).filter(k => !k.startsWith('chest_')).length;
      return 350 + count * 50;
    } catch {
      return 350;
    }
  });

  const [initialStreakState] = useState(() => resolveInitialStreakAndFreezes());
  const [streakFreezes, setStreakFreezes] = useState(initialStreakState.initialFreezes);
  const [streak, setStreak] = useState(initialStreakState.initialStreak);

  const [dailyStats, setDailyStats] = useState(() => {
    const today = getTodayKey();
    try {
      const parsed = JSON.parse(localStorage.getItem('bhasha_daily_stats') || 'null');
      if (parsed && parsed.date === today) {
        return { date: today, xp: parsed.xp || 0, lessons: parsed.lessons || 0, comboXp: parsed.comboXp || 0 };
      }
    } catch {}
    return { date: today, xp: 0, lessons: 0, comboXp: 0 };
  });

  const [gems, setGems] = useState(() => Number(localStorage.getItem('bhasha_gems') || 280));
  const [hearts, setHearts] = useState(() => Number(localStorage.getItem('bhasha_hearts') || 5));
  const [lastHeartLostAt, setLastHeartLostAt] = useState(() => {
    const saved = localStorage.getItem('bhasha_heart_lost_at');
    return saved ? Number(saved) : null;
  });

  const [dailyGoalXP, setDailyGoalXP] = useState(() => Number(localStorage.getItem('bhasha_daily_goal') || 20));
  const [equippedOutfit, setEquippedOutfit] = useState(() => localStorage.getItem('bhasha_outfit') || 'default');
  const [unlockedOutfits, setUnlockedOutfits] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bhasha_outfits') || '["default"]');
    } catch {
      return ['default'];
    }
  });

  // Persistent Settings & Lesson Experience Toggles
  const [soundMuted, setSoundMuted] = useState(() => {
    const saved = localStorage.getItem('bhasha_sound_muted') === '1';
    sounds.muted = saved;
    return saved;
  });
  const [showTransliteration, setShowTransliteration] = useState(() => localStorage.getItem('bhasha_translit') !== '0');
  const [animationsEnabled, setAnimationsEnabled] = useState(() => localStorage.getItem('bhasha_animations') !== '0');
  const [motivationalEnabled, setMotivationalEnabled] = useState(() => localStorage.getItem('bhasha_motivational') !== '0');
  const [listeningEnabled, setListeningEnabled] = useState(() => localStorage.getItem('bhasha_listening') !== '0');
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  // Modals
  const [isLangModalOpen, setIsLangModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [activeLesson, setActiveLesson] = useState(null);
  const [activeUnit, setActiveUnit] = useState(null);
  const [pendingUnlockLessonId, setPendingUnlockLessonId] = useState(null);
  const [guidebookUnit, setGuidebookUnit] = useState(null);

  // Lazy load active course module
  useEffect(() => {
    let cancelled = false;
    if (!courseMap[selectedLangId]) {
      loadCourse(selectedLangId).then((course) => {
        if (!cancelled && course) {
          setCourseMap(prev => ({ ...prev, [selectedLangId]: course }));
        }
      });
    }
    return () => { cancelled = true; };
  }, [selectedLangId, courseMap]);

  // Apply theme, reduce-motion preference, and PWA status-bar theme-color
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-saffron');
    if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
    root.classList.toggle('reduce-motion', !animationsEnabled);
    const metaTheme = document.getElementById('theme-color-meta') || document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#131f24' : '#ffffff');
    }
    localStorage.setItem('bhasha_theme', themeMode);
    localStorage.setItem('bhasha_animations', animationsEnabled ? '1' : '0');
  }, [theme, themeMode, animationsEnabled]);

  useEffect(() => {
    localStorage.setItem('bhasha_sound_muted', soundMuted ? '1' : '0');
    sounds.muted = soundMuted;
  }, [soundMuted]);

  useEffect(() => {
    localStorage.setItem('bhasha_translit', showTransliteration ? '1' : '0');
  }, [showTransliteration]);

  useEffect(() => {
    localStorage.setItem('bhasha_motivational', motivationalEnabled ? '1' : '0');
  }, [motivationalEnabled]);

  useEffect(() => {
    localStorage.setItem('bhasha_listening', listeningEnabled ? '1' : '0');
  }, [listeningEnabled]);

  // Sync selected course ID
  useEffect(() => {
    localStorage.setItem('bhasha_lang', selectedLangId);
  }, [selectedLangId]);

  // Sync gamification states to localStorage
  useEffect(() => {
    localStorage.setItem('bhasha_streak', streak);
    localStorage.setItem('bhasha_streak_freezes', streakFreezes);
    localStorage.setItem('bhasha_xp', totalXP);
    localStorage.setItem('bhasha_daily_stats', JSON.stringify(dailyStats));
    localStorage.setItem('bhasha_gems', gems);
    localStorage.setItem('bhasha_hearts', hearts);
    if (lastHeartLostAt) {
      localStorage.setItem('bhasha_heart_lost_at', String(lastHeartLostAt));
    } else {
      localStorage.removeItem('bhasha_heart_lost_at');
    }
    localStorage.setItem('bhasha_daily_goal', dailyGoalXP);
    localStorage.setItem('bhasha_outfit', equippedOutfit);
    localStorage.setItem('bhasha_outfits', JSON.stringify(unlockedOutfits));
    localStorage.setItem('bhasha_completed', JSON.stringify(completedLessons));
  }, [streak, streakFreezes, totalXP, dailyStats, gems, hearts, lastHeartLostAt, dailyGoalXP, equippedOutfit, unlockedOutfits, completedLessons]);

  // Passive Heart Regeneration check (every 30s when < 5 hearts)
  useEffect(() => {
    if (hearts >= 5 || !lastHeartLostAt) return;

    const checkRegen = () => {
      const now = Date.now();
      const elapsed = now - lastHeartLostAt;
      if (elapsed >= HEART_REGEN_MS) {
        const gained = Math.floor(elapsed / HEART_REGEN_MS);
        setHearts(prev => {
          const next = Math.min(5, prev + gained);
          setLastHeartLostAt(next >= 5 ? null : lastHeartLostAt + gained * HEART_REGEN_MS);
          return next;
        });
      }
    };

    checkRegen();
    const timer = setInterval(checkRegen, 30000);
    return () => clearInterval(timer);
  }, [hearts, lastHeartLostAt]);

  // Deep-link synchronization on popstate
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const langParam = params.get('lang');
      if (langParam) {
        const found = INDIAN_LANGUAGES_META.find(l => l.id.toLowerCase() === langParam.toLowerCase());
        if (found) setSelectedLangId(found.id);
      }
      const tabParam = params.get('tab');
      if (tabParam && VALID_TABS.includes(tabParam)) {
        setActiveTab(tabParam);
      }
      const lessonParam = params.get('lesson');
      if (lessonParam && activeCourse) {
        const allLessons = activeCourse.units?.flatMap(u => u.lessons || []) || [];
        const targetLesson = allLessons.find(l => l.id === lessonParam);
        if (targetLesson) {
          const targetUnit = activeCourse.units.find(u => u.lessons?.some(l => l.id === targetLesson.id));
          setActiveLesson(targetLesson);
          setActiveUnit(targetUnit);
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [activeCourse]);

  // Sync URL query params and reset window scroll on tab/course switch
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.scrollTo({ top: 0, behavior: 'auto' });
    const url = new URL(window.location.href);
    if (url.searchParams.get('tab') !== activeTab || url.searchParams.get('lang') !== selectedLangId) {
      url.searchParams.set('tab', activeTab);
      url.searchParams.set('lang', selectedLangId);
      window.history.replaceState(null, '', url.toString());
    }
  }, [activeTab, selectedLangId]);

  const [questClaimTick, setQuestClaimTick] = useState(0);

  // Live badge count: number of completed daily quests ready to claim today
  const unreadQuestsCount = (() => {
    void questClaimTick;
    const today = getTodayKey();
    let claimed = {};
    try {
      claimed = JSON.parse(localStorage.getItem(`bhasha_claimed_quests_${today}`) || '{}');
    } catch {}
    const aksharaCount = Number(localStorage.getItem('bhasha_akshara_count') || 0);
    let ready = 0;
    if (dailyStats.xp >= dailyGoalXP && !claimed['q-xp']) ready++;
    if (dailyStats.lessons >= 2 && !claimed['q-lessons']) ready++;
    if (dailyStats.comboXp >= 15 && !claimed['q-combo']) ready++;
    if (aksharaCount >= 10 && !claimed['q-akshara']) ready++;
    return ready;
  })();

  // Toggle Theme
  const handleToggleTheme = () => {
    setThemeMode(theme === 'dark' ? 'light' : 'dark');
  };

  const handleToggleSound = () => {
    sounds.muted = !soundMuted;
    setSoundMuted(!soundMuted);
    sounds.playPop();
  };

  const handleToggleTransliteration = () => {
    sounds.playPop();
    setShowTransliteration(prev => !prev);
  };

  // Unified reward & daily goal progression
  const recordActivityReward = useCallback(({ xp = 0, earnedGems = 0, comboXp = 0, countLesson = false }) => {
    const today = getTodayKey();
    const lastActive = localStorage.getItem('bhasha_last_active_date');
    if (lastActive !== today) {
      localStorage.setItem('bhasha_last_active_date', today);
      setStreak(prev => Math.max(1, prev + 1));
    }

    if (xp > 0) {
      setTotalXP(prev => prev + xp);
    }
    if (earnedGems > 0) {
      setGems(prev => prev + earnedGems);
    }

    setDailyStats(prev => {
      const base = prev.date === today ? prev : { date: today, xp: 0, lessons: 0, comboXp: 0 };
      return {
        date: today,
        xp: base.xp + xp,
        lessons: base.lessons + (countLesson ? 1 : 0),
        comboXp: base.comboXp + comboXp
      };
    });
  }, []);

  // Start a lesson
  const handleStartLesson = (lesson, unit, opts = {}) => {
    if (hearts <= 0) {
      setHearts(5);
      setLastHeartLostAt(null);
    }
    setPendingUnlockLessonId(opts.isJumpTest ? lesson.id : null);
    setActiveLesson(lesson);
    setActiveUnit(unit);
  };

  // Jump to lesson / test-out unlock prior lessons in path (only after passing!)
  const handleUnlockUpToLesson = (targetLessonId) => {
    const allLessons = selectedLanguage.units?.flatMap(u => u.lessons || []) || [];
    const targetIdx = allLessons.findIndex(l => l.id === targetLessonId);
    if (targetIdx !== -1) {
      setCompletedLessons(prev => {
        const next = { ...prev };
        for (let i = 0; i < targetIdx; i++) {
          next[allLessons[i].id] = true;
        }
        return next;
      });
      sounds.playFanfare();
    }
  };

  // Practice to earn +1 heart for free
  const handlePracticeHeart = () => {
    sounds.playCorrect();
    setHearts(prev => {
      const next = Math.min(5, prev + 1);
      if (next >= 5) setLastHeartLostAt(null);
      return next;
    });
  };

  // Complete a lesson
  const handleCompleteLesson = (lessonId, earnedXp = 20, isFlawless = false, comboXp = 0) => {
    setCompletedLessons(prev => ({ ...prev, [lessonId]: true }));
    if (pendingUnlockLessonId === lessonId) {
      handleUnlockUpToLesson(lessonId);
      setPendingUnlockLessonId(null);
    }
    const rewardGems = 25 + (isFlawless ? 5 : 0);
    recordActivityReward({
      xp: earnedXp,
      earnedGems: rewardGems,
      comboXp,
      countLesson: true
    });
  };

  // Deduct heart on mistake
  const handleDeductHeart = () => {
    setHearts(prev => {
      const next = Math.max(0, prev - 1);
      if (next < 5) {
        setLastHeartLostAt(curr => curr || Date.now());
      }
      return next;
    });
  };

  // Refill hearts with Gems (20 gems)
  const handleRefillHearts = () => {
    if (gems >= 20 && hearts < 5) {
      sounds.playCorrect();
      setGems(prev => prev - 20);
      setHearts(5);
      setLastHeartLostAt(null);
    }
  };

  // Buy Streak Freeze in Shop (50 gems, max 2)
  const handleBuyStreakFreeze = () => {
    if (gems >= 50 && streakFreezes < 2) {
      sounds.playFanfare();
      setGems(prev => prev - 50);
      setStreakFreezes(prev => Math.min(2, prev + 1));
    }
  };

  // Spend gems for shop outfits
  const handleSpendGems = (amount, outfitId) => {
    if (gems >= amount) {
      setGems(prev => prev - amount);
      if (outfitId) {
        setUnlockedOutfits(prev => [...new Set([...prev, outfitId])]);
        setEquippedOutfit(outfitId);
      }
    }
  };

  // Claim unit chest reward
  const handleClaimChest = (unitId) => {
    const key = `chest_${unitId}`;
    if (!completedLessons[key]) {
      setCompletedLessons(prev => ({ ...prev, [key]: true }));
      setGems(prev => prev + 50);
      sounds.playFanfare();
    }
  };

  // Reset Progress
  const handleResetProgress = () => {
    setCompletedLessons({});
    setStreak(1);
    setTotalXP(0);
    setDailyStats({ date: getTodayKey(), xp: 0, lessons: 0, comboXp: 0 });
    setStreakFreezes(1);
    setGems(100);
    setHearts(5);
    setLastHeartLostAt(null);
    setEquippedOutfit('default');
    setUnlockedOutfits(['default']);
    setQuestClaimTick(t => t + 1);
    localStorage.removeItem('bhasha_completed');
    localStorage.removeItem('bhasha_read_stories');
    localStorage.removeItem('bhasha_claimed_quests');
    localStorage.removeItem(`bhasha_claimed_quests_${getTodayKey()}`);
    localStorage.removeItem('bhasha_completed_roleplays');
    localStorage.removeItem('bhasha_flawless');
    localStorage.removeItem('bhasha_akshara_count');
    localStorage.removeItem('bhasha_audio_count');
    localStorage.removeItem('bhasha_letter_mastery');
    localStorage.removeItem('bhasha_srs_mistakes');
    localStorage.removeItem('bhasha_xp');
    localStorage.removeItem('bhasha_daily_stats');
    localStorage.removeItem('bhasha_last_active_date');
    localStorage.removeItem('bhasha_heart_lost_at');
    localStorage.removeItem('bhasha_streak_freezes');
    sounds.playPop();
  };

  const nextHeartAt = hearts < 5 && lastHeartLostAt ? lastHeartLostAt + HEART_REGEN_MS : null;

  return (
    <div className={`min-h-screen flex flex-row font-sans transition-colors duration-200 overflow-x-clip max-w-full w-full ${
      theme === 'light'
        ? 'bg-white text-slate-800'
        : 'bg-[#131f24] text-white'
    }`}>

      {/* Duolingo Left Fixed Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        selectedLanguage={selectedLanguage}
        onOpenLanguageSelector={() => setIsLangModalOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        showTransliteration={showTransliteration}
        onToggleTransliteration={handleToggleTransliteration}
        unreadQuestsCount={unreadQuestsCount}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
      />

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 max-w-full overflow-x-clip">

        {/* Top Header Bar */}
        <Header
          selectedLanguage={selectedLanguage}
          allLanguages={INDIAN_LANGUAGES_META}
          onSelectLanguage={(lang) => {
            setSelectedLangId(lang.id);
            setActiveTab('learn');
          }}
          onOpenLanguageSelector={() => setIsLangModalOpen(true)}
          streak={streak}
          streakFreezes={streakFreezes}
          gems={gems}
          hearts={hearts}
          nextHeartAt={nextHeartAt}
          completedLessonsCount={completedLessonsCount}
          onRefillHearts={handleRefillHearts}
          onPracticeHeart={handlePracticeHeart}
          soundMuted={soundMuted}
          onToggleSound={handleToggleSound}
          showTransliteration={showTransliteration}
          onToggleTransliteration={handleToggleTransliteration}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenInstallModal={() => setIsInstallModalOpen(true)}
        />

        {/* Dynamic Main View */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-4 xl:px-8 py-4 sm:py-6 pb-28 lg:pb-12 max-w-full overflow-x-clip">

          {activeTab === 'learn' && (
            <div className="flex flex-col lg:flex-row gap-4 min-[1100px]:gap-4 xl:gap-8 items-start justify-center w-full">
              <div className="flex-1 w-full min-w-0 max-w-xl mx-auto">
                <LessonPath
                  key={selectedLangId}
                  selectedLanguage={selectedLanguage}
                  isLoading={isCourseLoading}
                  completedLessons={completedLessons}
                  onStartLesson={handleStartLesson}
                  onUnlockUpToLesson={handleUnlockUpToLesson}
                  onClaimChest={handleClaimChest}
                  onOpenGuidebook={(unit) => setGuidebookUnit(unit)}
                  equippedOutfit={equippedOutfit}
                  theme={theme}
                />
              </div>

              <RightSidebar
                selectedLanguage={selectedLanguage}
                onOpenLanguageSelector={() => setIsLangModalOpen(true)}
                streak={streak}
                streakFreezes={streakFreezes}
                hearts={hearts}
                nextHeartAt={nextHeartAt}
                gems={gems}
                totalXP={totalXP}
                dailyXP={dailyStats.xp}
                dailyGoalXP={dailyGoalXP}
                dailyLessons={dailyStats.lessons}
                dailyComboXP={dailyStats.comboXp}
                onRefillHearts={handleRefillHearts}
                onPracticeHeart={handlePracticeHeart}
                onOpenLeagues={() => setActiveTab('leaderboard')}
                onOpenQuests={() => setActiveTab('quests')}
                onOpenShop={() => setActiveTab('shop')}
                onSelectTab={setActiveTab}
                equippedOutfit={equippedOutfit}
                completedLessonsCount={completedLessonsCount}
                theme={theme}
              />
            </div>
          )}

          {['letters', 'words', 'practice', 'akshara', 'mistakes', 'roleplay', 'stories', 'matrix'].includes(activeTab) && (
            <Suspense fallback={<ViewLoader />}>
              <AksharaTrainer
                key={selectedLangId}
                selectedLanguage={selectedLanguage}
                completedLessons={completedLessons}
                onAddGems={(amount) => recordActivityReward({ earnedGems: amount })}
                onAwardActivity={(xpAmt, gemsAmt = 5) => recordActivityReward({ xp: xpAmt, earnedGems: gemsAmt })}
                onPracticeHeart={handlePracticeHeart}
                onNavigateLearn={() => setActiveTab('learn')}
                initialSubMode={
                  activeTab === 'words' ? 'words' :
                  activeTab === 'mistakes' ? 'mistakes' :
                  activeTab === 'roleplay' ? 'roleplay' :
                  activeTab === 'stories' ? 'stories' :
                  activeTab === 'matrix' ? 'matrix' : 'letters'
                }
                onSelectTab={setActiveTab}
                theme={theme}
              />
            </Suspense>
          )}

          {activeTab === 'leaderboard' && (
            <Suspense fallback={<ViewLoader />}>
              <Leaderboard
                userXP={totalXP}
                completedLessonsCount={completedLessonsCount}
                equippedOutfit={equippedOutfit}
                theme={theme}
              />
            </Suspense>
          )}

          {activeTab === 'quests' && (
            <Suspense fallback={<ViewLoader />}>
              <QuestsView
                completedLessonsCount={completedLessonsCount}
                dailyXP={dailyStats.xp}
                dailyGoalXP={dailyGoalXP}
                dailyLessons={dailyStats.lessons}
                dailyComboXP={dailyStats.comboXp}
                onAddGems={(amount) => setGems(prev => prev + amount)}
                onQuestClaimed={() => setQuestClaimTick(t => t + 1)}
                theme={theme}
              />
            </Suspense>
          )}

          {activeTab === 'shop' && (
            <Suspense fallback={<ViewLoader />}>
              <ShopView
                gems={gems}
                hearts={hearts}
                streakFreezes={streakFreezes}
                onBuyStreakFreeze={handleBuyStreakFreeze}
                onRefillHearts={handleRefillHearts}
                onSpendGems={handleSpendGems}
                equippedOutfit={equippedOutfit}
                onEquipOutfit={(id) => setEquippedOutfit(id)}
                unlockedOutfits={unlockedOutfits}
                theme={theme}
              />
            </Suspense>
          )}

          {activeTab === 'profile' && (
            <Suspense fallback={<ViewLoader />}>
              <ProfileView
                streak={streak}
                totalXP={totalXP}
                gems={gems}
                completedLessonsCount={completedLessonsCount}
                selectedLanguage={selectedLanguage}
                equippedOutfit={equippedOutfit}
                theme={theme}
              />
            </Suspense>
          )}

        </main>
      </div>

      {/* Interactive Lesson Modal */}
      {activeLesson && (
        <LessonModal
          key={activeLesson.id}
          isOpen={!!activeLesson}
          lesson={activeLesson}
          _unit={activeUnit}
          selectedLanguage={selectedLanguage}
          hearts={hearts}
          onDeductHeart={handleDeductHeart}
          onCompleteLesson={handleCompleteLesson}
          onClose={() => {
            setPendingUnlockLessonId(null);
            setActiveLesson(null);
          }}
          showTransliteration={showTransliteration}
          equippedOutfit={equippedOutfit}
          theme={theme}
          animationsEnabled={animationsEnabled}
          motivationalEnabled={motivationalEnabled}
          listeningEnabled={listeningEnabled}
          gems={gems}
          completedLessonsCount={completedLessonsCount}
          dailyStats={dailyStats}
          dailyGoalXP={dailyGoalXP}
          onRefillHearts={handleRefillHearts}
          onPracticeHeart={handlePracticeHeart}
          onOpenShop={() => {
            setActiveLesson(null);
            setActiveTab('shop');
          }}
        />
      )}

      {/* Unit Guidebook Modal */}
      {guidebookUnit && (
        <GuidebookModal
          isOpen={!!guidebookUnit}
          onClose={() => setGuidebookUnit(null)}
          unit={guidebookUnit}
          selectedLanguage={selectedLanguage}
          theme={theme}
        />
      )}

      {/* Language Course Selector Modal */}
      <LanguageSelectorModal
        isOpen={isLangModalOpen}
        onClose={() => setIsLangModalOpen(false)}
        selectedLanguage={selectedLanguage}
        onSelectLanguage={(lang) => {
          setSelectedLangId(lang.id);
          setActiveTab('learn');
          if (hearts <= 0) {
            setHearts(5);
            setLastHeartLostAt(null);
          }
        }}
        theme={theme}
      />

      {/* Settings & Preferences Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        theme={theme}
        themeMode={themeMode}
        onSelectTheme={setThemeMode}
        soundMuted={soundMuted}
        onToggleSound={handleToggleSound}
        showTransliteration={showTransliteration}
        onToggleTransliteration={handleToggleTransliteration}
        animationsEnabled={animationsEnabled}
        onToggleAnimations={() => {
          sounds.playPop();
          setAnimationsEnabled(prev => !prev);
        }}
        motivationalEnabled={motivationalEnabled}
        onToggleMotivational={() => {
          sounds.playPop();
          setMotivationalEnabled(prev => !prev);
        }}
        listeningEnabled={listeningEnabled}
        onToggleListening={() => {
          sounds.playPop();
          setListeningEnabled(prev => !prev);
        }}
        dailyGoalXP={dailyGoalXP}
        onChangeDailyGoal={setDailyGoalXP}
        onResetProgress={handleResetProgress}
        selectedLanguage={selectedLanguage}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
      />

      {/* Install PWA Mobile App Modal */}
      <InstallAppModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        theme={theme}
        deferredPrompt={deferredInstallPrompt}
        onPromptConsumed={() => setDeferredInstallPrompt(null)}
      />

    </div>
  );
}
