import React, { useState } from 'react';
import { Award, Clock, ArrowUp, ArrowDown, Lock } from 'lucide-react';
import { LEADERBOARD_USERS } from '../data/languages';
import { DESI_LEAGUES } from '../data/innovations';
import Mascot from './Mascot';
import CourseFlagIcon from './CourseFlagIcon';
import { sounds } from '../utils/audio';

function formatLeagueName(name) {
  if (!name) return 'Ganga League';
  return name.endsWith('League') ? name : `${name} League`;
}

function getLeagueBadgeGradient(id) {
  switch (id) {
    case 'ganga':
      return 'from-[#38bdf8] via-[#0ea5e9] to-[#0284c7]';
    case 'godavari':
      return 'from-[#fbbf24] via-[#f59e0b] to-[#d97706]';
    case 'kaveri':
      return 'from-[#6ee7b7] via-[#10b981] to-[#059669]';
    case 'himalaya':
      return 'from-[#e879f9] via-[#a855f7] to-[#7e22ce]';
    case 'kohinoor':
      return 'from-[#f472b6] via-[#a855f7] to-[#38bdf8]';
    default:
      return 'from-[#38bdf8] to-[#0284c7]';
  }
}

export default function Leaderboard({
  userXP = 240,
  completedLessonsCount = 1,
  equippedOutfit = 'default',
  theme = 'light'
}) {
  const isDark = theme === 'dark';

  const currentLeagueIdx = (() => {
    let idx = 0;
    DESI_LEAGUES.forEach((l, i) => {
      if (userXP >= l.minXp) idx = i;
    });
    return idx;
  })();
  const currentLeague = DESI_LEAGUES[currentLeagueIdx] || DESI_LEAGUES[0];
  const [selectedLeagueId, setSelectedLeagueId] = useState(null);
  const activeLeague = DESI_LEAGUES.find(l => l.id === selectedLeagueId) || currentLeague;
  const activeLeagueIdx = DESI_LEAGUES.findIndex(l => l.id === activeLeague.id);
  const isViewingOwnLeague = activeLeague.id === currentLeague.id;

  const leaguePeers = LEADERBOARD_USERS.map((u, idx) => ({
    ...u,
    xp: activeLeague.minXp === 0 ? u.xp : activeLeague.minXp + (LEADERBOARD_USERS.length - idx) * 90 + (idx % 2) * 35,
    league: activeLeague.name
  }));

  const combinedUsers = isViewingOwnLeague
    ? [
        ...leaguePeers,
        { rank: 8, name: 'You (Learner)', avatar: '🎯', xp: userXP, league: currentLeague.name, country: 'India', isUser: true }
      ]
    : leaguePeers;

  const allUsers = combinedUsers
    .sort((a, b) => b.xp - a.xp)
    .map((u, i) => ({ ...u, rank: i + 1 }));

  const { activeCoursesCount, practicedLettersCount } = (() => {
    try {
      const comp = JSON.parse(localStorage.getItem('bhasha_completed') || '{}');
      const prefixes = new Set(Object.keys(comp).map(k => k.split('-')[0]).filter(p => p && !p.startsWith('chest')));
      const letters = JSON.parse(localStorage.getItem('bhasha_letter_mastery') || '{}');
      return {
        activeCoursesCount: Math.max(1, prefixes.size),
        practicedLettersCount: Object.keys(letters).length
      };
    } catch {
      return { activeCoursesCount: 1, practicedLettersCount: 0 };
    }
  })();

  const badges = [
    {
      title: 'Chai Connoisseur ☕',
      desc: 'Completed 2+ lessons and learned street greetings',
      unlocked: completedLessonsCount >= 2,
      icon: '🫖'
    },
    {
      title: 'Indian Polyglot',
      desc: 'Explore 2 or more Indian language courses',
      unlocked: activeCoursesCount >= 2,
      icon: <CourseFlagIcon language={{ id: 'hindi', flagEmoji: '🇮🇳' }} className="w-7 h-5" />
    },
    {
      title: 'Character Scholar 📜',
      desc: 'Practice 5+ characters in Characters & Letters',
      unlocked: practicedLettersCount >= 5,
      icon: '✍️'
    },
    {
      title: 'Rickshaw Navigator 🛺',
      desc: 'Complete 4+ lessons across regional units',
      unlocked: completedLessonsCount >= 4,
      icon: '🛺'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-16 select-none">

      {/* Duolingo Clean League Title + Emblem Trophy Carousel (frame_031s match) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {formatLeagueName(activeLeague.name)}
            </h1>
            <div className="flex items-center gap-3 mt-1 text-xs font-black uppercase tracking-wider text-slate-400">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> 3 DAYS LEFT
              </span>
              <span>•</span>
              <span className="text-[#58cc02]">Top 3 advance</span>
            </div>
          </div>

          <div className={`px-3.5 py-2 rounded-2xl border-2 text-right shrink-0 ${
            isDark ? 'bg-[#18262d] border-[#2b3e48]' : 'bg-white border-slate-200'
          }`}>
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              {isViewingOwnLeague ? 'Your Rank' : 'Your XP'}
            </p>
            <p className="text-lg font-black text-[#ffc800] leading-tight">
              {isViewingOwnLeague ? `#${allUsers.find(u => u.isUser)?.rank || 1}` : `${userXP} XP`}
            </p>
          </div>
        </div>

        {/* Horizontal Sculpted League Shield / Trophy Emblems (frame_023s & frame_031s match) */}
        <div className="flex items-center justify-between sm:justify-center gap-2 sm:gap-5 py-2 pr-6 sm:pr-0 [mask-image:linear-gradient(to_right,black_88%,transparent)] sm:[mask-image:none] overflow-x-auto no-scrollbar">
          {DESI_LEAGUES.map((l, idx) => {
            const isSelected = l.id === activeLeague.id;
            const isLocked = idx > currentLeagueIdx;
            const isCurrent = l.id === currentLeague.id;
            const grad = getLeagueBadgeGradient(l.id);

            return (
              <button
                key={l.id}
                onClick={() => {
                  sounds.playPop();
                  setSelectedLeagueId(l.id);
                }}
                title={`${l.name} (${l.minXp}+ XP)`}
                className={`relative flex flex-col items-center gap-1.5 transition-all cursor-pointer shrink-0 px-1.5 py-1 ${
                  isSelected ? 'scale-110' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <div className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shadow-lg transition-all ${
                  isLocked && !isSelected
                    ? isDark ? 'bg-[#202f36] border-2 border-[#2b3e48] text-slate-500' : 'bg-slate-200 border-2 border-slate-300 text-slate-400'
                    : `bg-gradient-to-br ${grad} border-2 border-white/30 text-white`
                } ${isSelected ? 'ring-4 ring-[#1cb0f6]/35' : ''}`}>
                  {isLocked && !isSelected ? (
                    <Lock className="w-5 h-5 opacity-70" />
                  ) : (
                    <span className="text-2xl sm:text-3xl drop-shadow">{l.icon}</span>
                  )}
                  {isCurrent && (
                    <span className="absolute -bottom-1.5 px-1.5 py-0.2 rounded-full text-[8px] font-black uppercase tracking-wider bg-[#58cc02] text-white shadow">
                      YOU
                    </span>
                  )}
                </div>
                <span className={`text-[10px] font-black uppercase tracking-wider truncate max-w-[68px] ${
                  idx === activeLeagueIdx
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-400'
                }`}>
                  {l.name.replace(' League', '').replace(' Diamond', '')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">

        {/* Rankings List (Immediately Visible on Mobile Above the Fold!) */}
        <div className={`md:col-span-2 rounded-3xl border-2 overflow-hidden transition-colors ${
          isDark ? 'bg-[#131f24] border-[#2b3e48]' : 'bg-white border-slate-200'
        }`}>
          <div className={`divide-y ${isDark ? 'divide-[#202f36]' : 'divide-slate-100'}`}>
            {allUsers.map((learner) => {
              const isPromotion = learner.rank <= 3;
              const isDemotion = learner.rank >= allUsers.length - 2;
              const showPromotionDivider = learner.rank === 3 && allUsers.length > 3;
              const showDemotionDivider = learner.rank === allUsers.length - 2 && learner.rank > 3;

              return (
                <React.Fragment key={learner.rank}>
                  {showDemotionDivider && (
                    <div className={`px-4 py-1.5 flex items-center justify-center gap-2 text-[10px] font-black tracking-wider uppercase select-none ${
                      isDark ? 'bg-[#2a1215]/70 text-[#ff4b4b]' : 'bg-rose-50 text-[#ff4b4b]'
                    }`}>
                      <div className="h-px flex-1 bg-[#ff4b4b]/30" />
                      <span className="flex items-center gap-1 shrink-0">
                        <ArrowDown className="w-3 h-3" /> Demotion Zone
                      </span>
                      <div className="h-px flex-1 bg-[#ff4b4b]/30" />
                    </div>
                  )}

                  <div
                    className={`flex items-center justify-between px-4 py-3 transition ${
                      learner.isUser
                        ? isDark
                          ? 'bg-[#18262d] border-l-4 border-l-[#58cc02]'
                          : 'bg-emerald-50/90 border-l-4 border-l-[#58cc02]'
                        : isDark
                        ? 'hover:bg-[#18262d]/60'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className={`w-7 text-center font-black text-sm shrink-0 ${
                        learner.rank === 1 ? 'text-xl' :
                        learner.rank === 2 ? 'text-lg' :
                        learner.rank === 3 ? 'text-lg' :
                        isPromotion ? 'text-[#58cc02]' :
                        isDemotion ? 'text-[#ff4b4b]' :
                        'text-slate-400'
                      }`}>
                        {learner.rank === 1 ? '🥇' : learner.rank === 2 ? '🥈' : learner.rank === 3 ? '🥉' : learner.rank}
                      </span>

                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl shrink-0 border-2 ${
                        learner.isUser
                          ? 'bg-[#58cc02]/15 border-[#58cc02]'
                          : isDark ? 'bg-[#18262d] border-[#2b3e48]' : 'bg-slate-100 border-slate-200'
                      }`}>
                        {learner.avatar}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className={`text-sm truncate ${
                          learner.isUser ? 'font-black text-[#58cc02]' : 'font-extrabold text-slate-900 dark:text-white'
                        }`}>
                          {learner.name}
                        </p>
                        <p className="text-[11px] text-slate-400 font-bold truncate">
                          {learner.country}
                        </p>
                      </div>
                    </div>

                    <div className={`text-right shrink-0 ml-2 font-black text-sm ${
                      learner.isUser ? 'text-[#58cc02]' : isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}>
                      {learner.xp} XP
                    </div>
                  </div>

                  {showPromotionDivider && (
                    <div className={`px-4 py-1.5 flex items-center justify-center gap-2 text-[10px] font-black tracking-wider uppercase select-none ${
                      isDark ? 'bg-[#142818]/70 text-[#58cc02]' : 'bg-emerald-50 text-[#46a302]'
                    }`}>
                      <div className="h-px flex-1 bg-[#58cc02]/30" />
                      <span className="flex items-center gap-1 shrink-0">
                        <ArrowUp className="w-3 h-3" /> Promotion Zone
                      </span>
                      <div className="h-px flex-1 bg-[#58cc02]/30" />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Badges / Desi Achievements */}
        <div className={`rounded-3xl p-5 border-2 space-y-4 transition-colors ${
          isDark ? 'bg-[#18262d] border-[#2b3e48]' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between">
            <h3 className="font-black text-sm uppercase tracking-wider flex items-center gap-1.5 text-slate-900 dark:text-white">
              <Award className="w-4 h-4 text-[#ffc800]" />
              <span>Language Badges</span>
            </h3>
            <span className="text-xs font-black text-[#58cc02]">
              {badges.filter(b => b.unlocked).length}/{badges.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {badges.map((b, i) => (
              <div
                key={i}
                className={`p-3 rounded-2xl border-2 flex items-start gap-3 transition ${
                  b.unlocked
                    ? isDark
                      ? 'bg-[#20333d] border-[#ffc800]/40 text-amber-200'
                      : 'bg-amber-50/60 border-amber-200 text-slate-800'
                    : isDark
                    ? 'bg-[#131f24] border-[#2b3e48] text-slate-500 opacity-60'
                    : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
                }`}
              >
                <div className={`text-xl p-1.5 rounded-xl shrink-0 ${
                  isDark ? 'bg-[#18262d]' : 'bg-white'
                }`}>
                  {b.icon}
                </div>
                <div>
                  <h4 className="font-black text-xs text-slate-900 dark:text-white">
                    {b.title}
                  </h4>
                  <p className="text-[11px] font-semibold mt-0.5 leading-snug text-slate-500 dark:text-slate-400">
                    {b.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-1 text-center">
            <Mascot mood="proud" size={70} outfit={equippedOutfit} message="Keep collecting XP! Shabaash!" className="justify-center" />
          </div>
        </div>

      </div>

    </div>
  );
}
