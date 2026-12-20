import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Target, Zap, Sparkles, Clock, CheckCircle2, Gift } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../utils/audio';
import Mascot from './Mascot';

function getTodayKey() {
  return new Date().toLocaleDateString('en-CA');
}

function getTimeUntilMidnightLabel() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const mins = Math.max(1, Math.ceil((midnight.getTime() - now.getTime()) / (1000 * 60)));
  if (mins < 60) return `${mins} ${mins === 1 ? 'MINUTE' : 'MINUTES'}`;
  const hrs = Math.ceil(mins / 60);
  return `${hrs} ${hrs === 1 ? 'HOUR' : 'HOURS'}`;
}

const NUDGE_REACTIONS = [
  { id: 'flex', emoji: '💪', message: "Let's finish strong!" },
  { id: 'cat', emoji: '😼', message: 'You got this, keep going!' },
  { id: 'clap', emoji: '👏', message: 'Awesome teamwork today!' },
  { id: 'sheru', emoji: '🐯', message: 'Sheru is cheering for us!' }
];

function QuestChestIcon({ tier, unlocked, claimed }) {
  const colors =
    tier === 'Bronze Chest'
      ? { body: '#b45309', lid: '#d97706', trim: '#fde68a' }
      : tier === 'Silver Chest'
      ? { body: '#0284c7', lid: '#38bdf8', trim: '#fef08a' }
      : tier === 'Gold Chest'
      ? { body: '#dc2626', lid: '#f59e0b', trim: '#fef08a' }
      : { body: '#7e22ce', lid: '#a855f7', trim: '#fde047' };

  return (
    <svg viewBox="0 0 48 48" className={`w-10 h-10 shrink-0 ${claimed ? 'opacity-45 grayscale' : unlocked ? 'animate-bounce' : ''}`}>
      <rect x="6" y="18" width="36" height="22" rx="4" fill={colors.body} />
      <path d="M4 19 C4 10 44 10 44 19 Z" fill={colors.lid} />
      <rect x="13" y="13" width="4" height="27" fill={colors.trim} />
      <rect x="31" y="13" width="4" height="27" fill={colors.trim} />
      <rect x="20" y="17" width="8" height="8" rx="2" fill="#fef08a" />
    </svg>
  );
}

export default function QuestsView({
  completedLessonsCount = 0,
  dailyXP = 0,
  dailyGoalXP = 20,
  dailyLessons = 0,
  dailyComboXP = 0,
  onAddGems,
  onQuestClaimed,
  theme = 'light'
}) {
  const isDark = theme === 'dark';
  const today = getTodayKey();
  const storageKey = `bhasha_claimed_quests_${today}`;

  const [activeSubTab, setActiveSubTab] = useState('quests'); // 'quests' | 'badges'
  const [showNudgeSheet, setShowNudgeSheet] = useState(false);
  const [selectedReaction, setSelectedReaction] = useState(NUDGE_REACTIONS[0]);
  const [nudgedToast, setNudgedToast] = useState(false);
  const [gifted, setGifted] = useState(false);
  const [friendBonus, setFriendBonus] = useState(0);
  const [claimedQuests, setClaimedQuests] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    if (!showNudgeSheet) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setShowNudgeSheet(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showNudgeSheet]);

  const aksharaCount = Number(localStorage.getItem('bhasha_akshara_count') || 0);

  const quests = [
    {
      id: 'q-xp',
      title: `Earn ${dailyGoalXP} XP`,
      desc: 'Lessons, stories, roleplays, or letters',
      current: Math.min(dailyGoalXP, dailyXP),
      target: dailyGoalXP,
      reward: 15,
      icon: Zap,
      color: 'text-[#ffc800]',
      tier: 'Bronze Chest'
    },
    {
      id: 'q-lessons',
      title: 'Complete 2 lessons',
      desc: 'Advance along your language path',
      current: Math.min(2, dailyLessons),
      target: 2,
      reward: 20,
      icon: Target,
      color: 'text-[#58cc02]',
      tier: 'Silver Chest'
    },
    {
      id: 'q-combo',
      title: 'Earn 15 Combo Bonus XP',
      desc: 'Answer consecutive questions cleanly',
      current: Math.min(15, dailyComboXP),
      target: 15,
      reward: 25,
      icon: Sparkles,
      color: 'text-[#1cb0f6]',
      tier: 'Gold Chest'
    },
    {
      id: 'q-akshara',
      title: 'Explore 10 Characters',
      desc: 'Practice letters & strokes',
      current: Math.min(10, aksharaCount),
      target: 10,
      reward: 20,
      icon: Sparkles,
      color: 'text-[#a855f7]',
      tier: 'Royal Chest'
    }
  ];

  const handleClaim = (quest) => {
    if (claimedQuests[quest.id] || quest.current < quest.target) return;
    sounds.playFanfare();
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 }
    });
    const updated = { ...claimedQuests, [quest.id]: true };
    setClaimedQuests(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
    onAddGems?.(quest.reward);
    onQuestClaimed?.();
  };

  const completedCount = quests.filter(q => q.current >= q.target).length;
  const monthlyPoints = Math.min(25, completedLessonsCount + completedCount);
  const friendsProgress = Math.min(15, 7 + completedLessonsCount + friendBonus);
  const friendsPct = Math.min(100, Math.round((friendsProgress / 15) * 100));

  const now = new Date();
  const monthName = now.toLocaleString('en-US', { month: 'long' });
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const daysLeft = Math.max(1, endOfMonth.getDate() - now.getDate());
  const timeLeftLabel = getTimeUntilMidnightLabel();

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-16 select-none">

      {/* Duolingo /quests Sub-Tab Bar (QUESTS | BADGES) */}
      <div className={`grid grid-cols-2 border-b-2 ${isDark ? 'border-[#2b3e48]' : 'border-slate-200'}`}>
        {[
          { id: 'quests', label: 'Quests' },
          { id: 'badges', label: 'Badges' }
        ].map((tab) => {
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                sounds.playPop();
                setActiveSubTab(tab.id);
              }}
              className={`py-3 text-xs sm:text-sm font-black uppercase tracking-wider border-b-2 -mb-[2px] transition cursor-pointer ${
                active
                  ? 'border-[#1cb0f6] text-[#1cb0f6]'
                  : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Monthly Challenge Banner (Calmer Flat Duolingo Lavender-Purple #a568e8) */}
      <div className="bg-[#a568e8] border-b-4 border-[#894cc9] rounded-3xl p-4 sm:p-6 text-white shadow-lg relative overflow-hidden">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {monthName} Quest
            </h1>
            <p className="text-xs font-black uppercase tracking-wider text-white/85 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> {daysLeft} {daysLeft === 1 ? 'DAY' : 'DAYS'} LEFT
            </p>
          </div>

          <div className="shrink-0 -mt-1 -mr-1">
            <Mascot mood="cheering" size={76} />
          </div>
        </div>

        {/* Dark Inset Quest Points Meter */}
        <div className={`mt-3 rounded-2xl p-4 space-y-2.5 ${
          isDark ? 'bg-[#131f24]' : 'bg-white text-slate-900'
        }`}>
          <div className="flex items-center justify-between text-sm font-black">
            <span>Earn 25 Quest Points</span>
            <span className="text-xs text-[#d946ef]">Royal Badge ✨</span>
          </div>
          <div className={`relative h-6 rounded-full overflow-hidden flex items-center justify-center ${
            isDark ? 'bg-[#2b3e48]' : 'bg-slate-200'
          }`}>
            {monthlyPoints > 0 && (
              <div
                className="absolute left-0 top-0 bottom-0 bg-[#d946ef] rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(8, (monthlyPoints / 25) * 100))}%` }}
              />
            )}
            <span className={`relative z-10 text-xs font-black ${
              monthlyPoints > 12 || isDark ? 'text-white drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.75)]' : 'text-slate-600'
            }`}>
              {monthlyPoints} / 25
            </span>
          </div>
        </div>
      </div>

      {/* Friends Quest Section (shown on Quests tab) */}
      {activeSubTab === 'quests' && (
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-black uppercase tracking-wider text-slate-400">
            FRIENDS QUEST
          </h2>
          <span className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> 1D
          </span>
        </div>

        <div className={`rounded-3xl border-2 p-4 sm:p-5 space-y-4 ${
          isDark ? 'bg-[#18262d] border-[#2b3e48]' : 'bg-white border-slate-200'
        }`}>
          {/* Friends Duo Banner */}
          <div className={`rounded-2xl py-3 px-4 flex items-center justify-center gap-6 ${
            isDark ? 'bg-[#2a173b]' : 'bg-purple-50'
          }`}>
            <div className="flex flex-col items-center">
              <Mascot mood="happy" size={56} />
              <span className="text-[10px] font-black text-purple-400 mt-0.5">You</span>
            </div>
            <span className="text-lg font-black text-purple-400">+</span>
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-indigo-500/20 border-2 border-indigo-400 flex items-center justify-center text-2xl">
                🧑‍🎓
              </div>
              <span className="text-[10px] font-black text-indigo-400 mt-0.5">Vikram</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 space-y-2">
                <h3 className="font-black text-base text-slate-900 dark:text-white">
                  Complete 15 lessons together
                </h3>
                <div className={`relative h-5 rounded-full overflow-hidden flex items-center justify-center ${
                  isDark ? 'bg-[#2b3e48]' : 'bg-slate-200'
                }`}>
                  <div
                    className="absolute left-0 top-0 bottom-0 bg-[#a855f7] rounded-full transition-all duration-500"
                    style={{ width: `${friendsPct}%` }}
                  />
                  <span className="relative z-10 text-[11px] font-black text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] px-2">
                    {friendsProgress} / 15
                  </span>
                </div>
              </div>
              <QuestChestIcon tier="Gold Chest" unlocked={friendsProgress >= 15} claimed={false} />
            </div>

            <div className="space-y-1 text-xs font-bold pt-1">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#d946ef]" /> You
                </span>
                <span className="text-slate-400">
                  {completedLessonsCount + friendBonus} {completedLessonsCount + friendBonus === 1 ? 'lesson' : 'lessons'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-700" /> Vikram
                </span>
                <span className="text-slate-400">7 lessons</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              onClick={() => {
                sounds.playPop();
                setShowNudgeSheet(true);
              }}
              className="py-2.5 px-4 rounded-2xl btn-duo-outline font-black text-xs uppercase tracking-wider cursor-pointer flex items-center justify-center gap-1.5 text-slate-700 dark:text-white"
            >
              <span>{nudgedToast ? '✅ NUDGED!' : '👋 NUDGE'}</span>
            </button>

            <button
              onClick={() => {
                sounds.playPop();
                setGifted(true);
                setFriendBonus(prev => Math.min(3, prev + 1));
                setTimeout(() => setGifted(false), 2000);
              }}
              disabled={gifted}
              className={`py-2.5 px-4 rounded-2xl btn-duo-outline font-black text-xs uppercase tracking-wider cursor-pointer flex items-center justify-center gap-1.5 ${
                gifted ? 'text-[#58cc02]' : 'text-slate-700 dark:text-white'
              }`}
            >
              <Gift className="w-4 h-4 text-[#a855f7]" />
              <span>{gifted ? 'BOOST SENT!' : 'GIFT'}</span>
            </button>
          </div>
        </div>
      </div>
      )}

      {/* Badges Tab: Monthly Challenges & Earned Badges */}
      {activeSubTab === 'badges' && (
        <div className="space-y-4">
          <div className={`rounded-3xl border-2 p-5 sm:p-6 space-y-4 ${
            isDark ? 'bg-[#18262d] border-[#2b3e48]' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                Monthly Challenge Badges
              </h2>
              <span className="text-xs font-black text-[#a568e8] uppercase tracking-wider">
                {monthlyPoints >= 25 ? '1 / 12 EARNED' : 'IN PROGRESS'}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { name: `${monthName} Quest`, desc: `${monthlyPoints} / 25 Quest Points`, icon: '👑', unlocked: monthlyPoints >= 25 },
                { name: 'Streak Starter', desc: 'Complete 3 daily quests', icon: '⚡', unlocked: completedCount >= 3 },
                { name: 'Script Scholar', desc: 'Explore 10 Akshara letters', icon: '✍️', unlocked: aksharaCount >= 10 },
                { name: 'Lesson Sprinter', desc: 'Finish 2 lessons in a day', icon: '🎯', unlocked: dailyLessons >= 2 },
                { name: 'Combo Master', desc: 'Earn 15 Combo XP today', icon: '🔥', unlocked: dailyComboXP >= 15 },
                { name: 'Team Player', desc: 'Contribute to Friends Quest', icon: '🤝', unlocked: completedLessonsCount + friendBonus >= 1 }
              ].map((b) => (
                <div
                  key={b.name}
                  className={`p-3.5 rounded-2xl border-2 text-center space-y-1.5 transition ${
                    b.unlocked
                      ? 'border-[#ffc800]/60 bg-[#ffc800]/10'
                      : isDark ? 'border-[#2b3e48] bg-[#131f24] opacity-70' : 'border-slate-200 bg-slate-50 opacity-75'
                  }`}
                >
                  <div className={`text-3xl ${b.unlocked ? '' : 'grayscale opacity-60'}`}>{b.icon}</div>
                  <p className="text-xs font-black text-slate-900 dark:text-white leading-tight">{b.name}</p>
                  <p className="text-[10px] font-bold text-slate-400 leading-snug">{b.desc}</p>
                  <span className={`inline-block text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    b.unlocked ? 'bg-[#58cc02]/20 text-[#58cc02]' : isDark ? 'bg-[#20333d] text-slate-400' : 'bg-slate-200 text-slate-500'
                  }`}>
                    {b.unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Daily Quests List (frame_131s match: sleek rows + inline bar + treasure chest) */}
      {activeSubTab === 'quests' && (
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-black uppercase tracking-wider text-slate-400">
            DAILY QUESTS
          </h2>
          <span className="text-xs font-black uppercase tracking-wider text-[#ffc800] flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {timeLeftLabel}
          </span>
        </div>

        <div className={`rounded-3xl border-2 divide-y overflow-hidden ${
          isDark ? 'bg-[#18262d] border-[#2b3e48] divide-[#202f36]' : 'bg-white border-slate-200 divide-slate-100'
        }`}>
          {quests.map((q) => {
            const isCompleted = q.current >= q.target;
            const isClaimed = !!claimedQuests[q.id];
            const pct = Math.min(100, Math.round((q.current / Math.max(1, q.target)) * 100));

            return (
              <div
                key={q.id}
                className={`p-4 sm:p-5 flex items-center justify-between gap-4 transition ${
                  isClaimed ? 'opacity-65' : ''
                }`}
              >
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-black text-sm sm:text-base text-slate-900 dark:text-white truncate">
                      {q.title}
                    </h3>
                    <span className="text-xs font-black text-[#1cb0f6] shrink-0">
                      +{q.reward} 💎
                    </span>
                  </div>

                  {/* Duolingo Thick Progress Bar with Count Inside */}
                  <div className={`relative h-5 rounded-full overflow-hidden flex items-center justify-center ${
                    isDark ? 'bg-[#131f24]' : 'bg-slate-200'
                  }`}>
                    <div
                      className={`absolute left-0 top-0 bottom-0 rounded-full transition-all duration-300 ${
                        isCompleted ? 'bg-[#58cc02]' : 'bg-[#d946ef]'
                      }`}
                      style={{ width: `${Math.max(pct > 0 ? 12 : 0, pct)}%` }}
                    />
                    <span className={`relative z-10 text-[11px] font-black ${
                      pct > 35 || isDark ? 'text-white' : 'text-slate-600'
                    }`}>
                      {q.current} / {q.target}
                    </span>
                  </div>
                </div>

                {/* Right Chest / Claim Action */}
                <div className="shrink-0">
                  {isClaimed ? (
                    <div className="flex flex-col items-center gap-0.5 text-[#58cc02]">
                      <CheckCircle2 className="w-7 h-7" />
                      <span className="text-[9px] font-black uppercase">Claimed</span>
                    </div>
                  ) : isCompleted ? (
                    <button
                      onClick={() => handleClaim(q)}
                      className="flex flex-col items-center gap-0.5 cursor-pointer group"
                      title={`Claim +${q.reward} Gems`}
                    >
                      <QuestChestIcon tier={q.tier} unlocked={true} claimed={false} />
                      <span className="text-[10px] font-black uppercase text-[#58cc02] group-hover:underline">
                        OPEN
                      </span>
                    </button>
                  ) : (
                    <QuestChestIcon tier={q.tier} unlocked={false} claimed={false} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      )}

      {/* Duolingo Nudge Reaction Bottom Sheet (frame_127s exact match) */}
      {showNudgeSheet && (() => {
        const sheet = (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Nudge Vikram"
            onClick={() => setShowNudgeSheet(false)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center animate-in fade-in duration-150"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border-t-2 sm:border-2 p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-5 shadow-2xl animate-in slide-in-from-bottom duration-200 ${
                isDark ? 'bg-[#18262d] border-[#38464f] text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <div className="w-12 h-1.5 rounded-full bg-slate-500/40 mx-auto sm:hidden" />

              <h3 className="text-xl font-black text-center">Nudge Vikram</h3>

              {/* Preview Bubble with Right-Pointing Speech Tail (frame_127s match) */}
              <div className="flex items-center gap-3.5">
                <div className={`relative flex-1 p-3.5 rounded-2xl border-2 flex items-center gap-3 ${
                  isDark ? 'bg-[#131f24] border-[#2b3e48]' : 'bg-slate-50 border-slate-200'
                }`}>
                  <span className="text-3xl shrink-0">{selectedReaction.emoji}</span>
                  <span className="text-sm font-black">{selectedReaction.message}</span>
                  <div className={`w-3 h-3 rotate-45 absolute -right-[7px] top-1/2 -translate-y-1/2 border-r-2 border-t-2 ${
                    isDark ? 'bg-[#131f24] border-[#2b3e48]' : 'bg-slate-50 border-slate-200'
                  }`} />
                </div>
                <div className="w-12 h-12 rounded-full bg-indigo-500/20 border-2 border-indigo-400 flex items-center justify-center text-2xl shrink-0">
                  🧑‍🎓
                </div>
              </div>

              {/* 4 Selectable Reaction Cards */}
              <div className="grid grid-cols-4 gap-2.5">
                {NUDGE_REACTIONS.map((r) => {
                  const active = selectedReaction.id === r.id;
                  return (
                    <button
                      key={r.id}
                      onClick={() => {
                        sounds.playPop();
                        setSelectedReaction(r);
                      }}
                      className={`py-3 rounded-2xl border-2 flex items-center justify-center text-3xl cursor-pointer transition ${
                        active
                          ? 'border-[#1cb0f6] bg-[#1cb0f6]/15 ring-2 ring-[#1cb0f6]/30'
                          : isDark ? 'border-[#2b3e48] bg-[#131f24] hover:border-slate-500' : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      {r.emoji}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                <button
                  onClick={() => {
                    sounds.playFanfare();
                    setShowNudgeSheet(false);
                    setNudgedToast(true);
                    setTimeout(() => setNudgedToast(false), 2500);
                  }}
                  className="w-full py-3.5 rounded-2xl btn-duo-blue text-white font-black text-sm uppercase tracking-wider cursor-pointer"
                >
                  SEND NUDGE TO VIKRAM!
                </button>
                <button
                  onClick={() => setShowNudgeSheet(false)}
                  className="w-full py-2 text-xs font-black uppercase tracking-wider text-[#1cb0f6] hover:underline cursor-pointer"
                >
                  NO THANKS
                </button>
              </div>
            </div>
          </div>
        );

        return typeof document !== 'undefined' ? createPortal(sheet, document.body) : sheet;
      })()}

    </div>
  );
}
