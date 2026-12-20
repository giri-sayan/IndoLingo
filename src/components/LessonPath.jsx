import React, { useState } from 'react';
import { 
  ChevronUp,
  ChevronDown,
  Lock,
  Unlock,
  Sparkles,
  BookOpen
} from 'lucide-react';
import Mascot from './Mascot';
import { sounds } from '../utils/audio';

function DuoFilledStar({ className = "w-8 h-8" }) {
  return (
    <svg viewBox="0 0 28 28" className={className} fill="currentColor">
      <path d="M14 2.8c.7 0 1.35.4 1.66 1.03l2.63 5.33 5.88.86c.7.1 1.28.59 1.5 1.26.22.67.04 1.41-.47 1.9l-4.25 4.15 1 5.85c.12.7-.17 1.4-.74 1.82-.57.41-1.33.47-1.95.14L14 22.38l-5.26 2.76c-.62.33-1.38.27-1.95-.14-.57-.42-.86-1.12-.74-1.82l1-5.85-4.25-4.15c-.51-.49-.69-1.23-.47-1.9.22-.67.8-1.16 1.5-1.26l5.88-.86 2.63-5.33A1.85 1.85 0 0 1 14 2.8z" />
    </svg>
  );
}

// Mathematically symmetric 6-segment elliptical orbit ring matching Duolingo's original geometry
function DuoOrbitRing({ color }) {
  const cx = 52;
  const cy = 49;
  const rx = 46;
  const ry = 43;
  const arcHalfDeg = 18.5; // 37° arc + 23° center-to-center gap = exact 60° symmetry
  const sectorCenters = [-60, 0, 60, 120, 180, 240]; // gaps centered at 12:00, 2:00, 4:00, 6:00, 8:00, 10:00

  const toRad = (deg) => (deg * Math.PI) / 180;
  const pt = (deg) => [
    (cx + rx * Math.cos(toRad(deg))).toFixed(2),
    (cy + ry * Math.sin(toRad(deg))).toFixed(2)
  ];

  return (
    <svg
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[104px] h-[98px] pointer-events-none z-10"
      viewBox="0 0 104 98"
      fill="none"
      aria-hidden="true"
    >
      {sectorCenters.map((center) => {
        const [x1, y1] = pt(center - arcHalfDeg);
        const [x2, y2] = pt(center + arcHalfDeg);
        return (
          <path
            key={center}
            d={`M ${x1} ${y1} A ${rx} ${ry} 0 0 1 ${x2} ${y2}`}
            stroke={color}
            strokeWidth="7.5"
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}

function DuoFilledHeadphones({ className = "w-8 h-8" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 3a9 9 0 0 0-9 9v7a3 3 0 0 0 3 3h1a2 2 0 0 0 2-2v-5a2 2 0 0 0-2-2H5v-1a7 7 0 0 1 14 0v1h-2a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h1a3 3 0 0 0 3-3v-7a9 9 0 0 0-9-9z" />
    </svg>
  );
}

function DuoFilledBook({ className = "w-8 h-8" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M4 6a3 3 0 0 1 3-3h12a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H7a3 3 0 0 0-3 3V6zm14 11V5H7a1 1 0 0 0-1 1v12.2c.3-.13.63-.2 1-.2h11z" />
    </svg>
  );
}

function DuoFilledTrophy({ className = "w-8 h-8" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M19 4h-3V2H8v2H5a3 3 0 0 0-3 3v2a5 5 0 0 0 4.5 4.97A7 7 0 0 0 11 18.9V21H8a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2h-3v-2.1a7 7 0 0 0 4.5-4.93A5 5 0 0 0 22 9V7a3 3 0 0 0-3-3zM4 9V7a1 1 0 0 1 1-1h1v4.8A3 3 0 0 1 4 9zm16 0a3 3 0 0 1-2 1.8V6h1a1 1 0 0 1 1 1v2z" />
    </svg>
  );
}

function DuoFilledCheck({ className = "w-8 h-8 sm:w-9 sm:h-9" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function DuolingoChestGraphic({ isClaimed, _isUnitCompleted }) {
  return (
    <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0 drop-shadow-md">
      <rect x="8" y="24" width="48" height="32" rx="6" fill={isClaimed ? "#38464f" : "#d97706"} stroke={isClaimed ? "#202f36" : "#92400e"} strokeWidth="2" />
      <line x1="8" y1="38" x2="56" y2="38" stroke={isClaimed ? "#202f36" : "#b45309"} strokeWidth="2" />
      <rect x="18" y="24" width="6" height="32" fill={isClaimed ? "#4a5568" : "#fbbf24"} stroke={isClaimed ? "#2d3748" : "#d97706"} strokeWidth="1.5" />
      <rect x="40" y="24" width="6" height="32" fill={isClaimed ? "#4a5568" : "#fbbf24"} stroke={isClaimed ? "#2d3748" : "#d97706"} strokeWidth="1.5" />
      <path d="M6 24 C6 14 58 14 58 24 Z" fill={isClaimed ? "#4a5568" : "#f59e0b"} stroke={isClaimed ? "#202f36" : "#92400e"} strokeWidth="2" />
      <path d="M18 16 C20 14 24 14 24 24 L18 24 Z" fill={isClaimed ? "#2d3748" : "#fbbf24"} />
      <path d="M40 16 C42 14 46 14 46 24 L40 24 Z" fill={isClaimed ? "#2d3748" : "#fbbf24"} />
      <rect x="28" y="22" width="8" height="10" rx="2" fill={isClaimed ? "#718096" : "#fef08a"} stroke={isClaimed ? "#2d3748" : "#ca8a04"} strokeWidth="1.5" />
      <circle cx="32" cy="26" r="1.5" fill="#1a202c" />
      <line x1="32" y1="26" x2="32" y2="29" stroke="#1a202c" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export default function LessonPath({
  selectedLanguage,
  isLoading = false,
  completedLessons = {},
  onStartLesson,
  onUnlockUpToLesson: _onUnlockUpToLesson,
  onClaimChest,
  onOpenGuidebook,
  equippedOutfit = 'default',
  theme = 'dark'
}) {
  const isDark = theme === 'dark';
  const [selectedNode, setSelectedNode] = useState(null);
  const [prevLangUnitsKey, setPrevLangUnitsKey] = useState('');
  const [scrollDir, setScrollDir] = useState(null); // 'up' | 'down' | null

  // Sync URL helper ?test_node= once lazy course data loads without triggering setState-in-effect
  const langUnitsKey = `${selectedLanguage?.id || ''}:${selectedLanguage?.units?.length || 0}`;
  if (selectedLanguage?.units?.length && langUnitsKey !== prevLangUnitsKey) {
    setPrevLangUnitsKey(langUnitsKey);
    if (typeof window !== 'undefined') {
      const testNodeParam = new URLSearchParams(window.location.search).get('test_node');
      if (testNodeParam !== null) {
        const idx = parseInt(testNodeParam, 10);
        const l = selectedLanguage.units[0]?.lessons?.[idx];
        if (l) {
          setSelectedNode({ lesson: l, unit: selectedLanguage.units[0] });
        }
      }
    }
  }

  // Show floating jump-to-current button pointing toward active lesson when scrolled off-screen
  React.useEffect(() => {
    const updateScrollIndicator = () => {
      const activeEl = document.getElementById('active-lesson-node');
      if (!activeEl) {
        setScrollDir(window.scrollY > 320 ? 'up' : null);
        return;
      }
      const rect = activeEl.getBoundingClientRect();
      if (rect.bottom < 80) {
        setScrollDir('up');
      } else if (rect.top > window.innerHeight - 60) {
        setScrollDir('down');
      } else {
        setScrollDir(null);
      }
    };
    updateScrollIndicator();
    window.addEventListener('scroll', updateScrollIndicator, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollIndicator);
  }, [selectedLanguage?.id, completedLessons]);
  const [freeStudyMode, setFreeStudyMode] = useState(() => {
    return localStorage.getItem('bhasha_free_study_mode') === 'true';
  });

  const toggleFreeStudyMode = () => {
    sounds.playPop();
    setFreeStudyMode(prev => {
      const next = !prev;
      localStorage.setItem('bhasha_free_study_mode', String(next));
      return next;
    });
  };

  // Click outside or Escape to dismiss popover without blocking page scroll
  React.useEffect(() => {
    const handleDocumentClick = (e) => {
      if (selectedNode) {
        if (!e.target.closest('.lesson-popover-card') && !e.target.closest('.lesson-node-btn')) {
          setSelectedNode(null);
        }
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && selectedNode) {
        setSelectedNode(null);
      }
    };
    document.addEventListener('click', handleDocumentClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleDocumentClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedNode]);

  if (isLoading || !selectedLanguage?.units?.length) {
    return (
      <div className="space-y-6 pb-32 max-w-xl mx-auto animate-pulse">
        <div className={`h-24 rounded-3xl ${isDark ? 'bg-[#18262d]' : 'bg-slate-200'}`} />
        <div className="flex flex-col items-center gap-6 py-6">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={`w-20 h-20 rounded-full ${isDark ? 'bg-[#18262d]' : 'bg-slate-200'}`} />
          ))}
        </div>
      </div>
    );
  }

  const scrollToUnit = (unitId) => {
    sounds.playPop();
    const el = document.getElementById(`unit-banner-${unitId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const courseLessons = selectedLanguage.units?.flatMap(u => u.lessons || []) || [];
  const completedCourseLessonsCount = courseLessons.filter(l => completedLessons[l.id]).length;
  const isCourseGraduated = courseLessons.length > 0 && completedCourseLessonsCount >= courseLessons.length;

  const handleNodeClick = (lesson, unit) => {
    sounds.playPop();
    const isThisPopoverOpen = selectedNode?.lesson.id === lesson.id;

    // If popover is already open and unlocked, start lesson! Otherwise toggle popover.
    const lessonIdx = unit.lessons.findIndex(l => l.id === lesson.id);
    const unitIdx = selectedLanguage.units.findIndex(u => u.id === unit.id);
    const isCompleted = !!completedLessons[lesson.id];
    const isPrevCompleted = lessonIdx === 0
      ? (unitIdx === 0 || !!completedLessons[selectedLanguage.units[unitIdx - 1]?.lessons?.slice(-1)[0]?.id])
      : !!completedLessons[unit.lessons[lessonIdx - 1]?.id];
    const isStrictLocked = !isCompleted && !isPrevCompleted;
    const isLocked = !freeStudyMode && isStrictLocked;

    if (isThisPopoverOpen && !isLocked) {
      setSelectedNode(null);
      onStartLesson(lesson, unit);
    } else if (isThisPopoverOpen) {
      setSelectedNode(null);
    } else {
      const rowEl = document.getElementById(`lesson-row-${lesson.id}`);
      const rect = rowEl?.getBoundingClientRect();
      const defaultAbove = lessonIdx >= Math.max(2, unit.lessons.length - 1);
      const preferAbove = rect
        ? (rect.bottom > window.innerHeight - 280 && rect.top > 280) || (defaultAbove && rect.top > 280)
        : defaultAbove;
      setSelectedNode({ lesson, unit, preferAbove });
      setTimeout(() => {
        const card = document.querySelector('.lesson-popover-card');
        if (card) {
          card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else if (rowEl) {
          rowEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 40);
    }
  };

  const scrollToActiveNode = () => {
    sounds.playPop();
    const el = document.getElementById('active-lesson-node');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const _scrollToTop = () => {
    sounds.playPop();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6 pb-32 max-w-xl xl:max-w-[600px] mx-auto select-none relative w-full">
      {/* Compact Course Progress & Quick Jump Bar */}
      <div className="flex flex-row items-center justify-between gap-2 py-0.5">
        <div className="flex flex-nowrap items-center gap-1.5 flex-1 min-w-0 overflow-x-auto no-scrollbar py-0.5 pr-6 [mask-image:linear-gradient(to_right,black_80%,transparent)] sm:[mask-image:none]">
          {selectedLanguage.units.map((u, i) => {
            const uLessons = u.lessons || [];
            const uDone = uLessons.length > 0 && uLessons.every(l => completedLessons[l.id]);
            return (
              <button
                key={u.id}
                onClick={() => scrollToUnit(u.id)}
                className={`px-2.5 py-1 rounded-xl border text-[11px] font-black transition whitespace-nowrap cursor-pointer shrink-0 ${
                  uDone
                    ? 'bg-[#58cc02]/15 border-[#58cc02]/40 text-[#58cc02]'
                    : isDark
                    ? 'bg-[#18262d] hover:bg-[#20333d] border-[#2b3e48] hover:border-[#1cb0f6] text-slate-300 hover:text-white'
                    : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-emerald-400 text-slate-600 hover:text-slate-900'
                }`}
              >
                Unit {i + 1}
              </button>
            );
          })}
        </div>

        {/* Free Study Mode Toggle Pill */}
        <button
          onClick={toggleFreeStudyMode}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-xl border text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer shrink-0 ${
            freeStudyMode
              ? 'bg-amber-500/20 border-amber-400 text-amber-500 dark:text-amber-300'
              : isDark
              ? 'bg-[#18262d] border-[#2b3e48] text-slate-400 hover:text-slate-200'
              : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
          }`}
          title="Toggle between sequential unlock and free exploration"
        >
          {freeStudyMode ? <Unlock className="w-3 h-3 text-amber-400" /> : <Lock className="w-3 h-3 text-slate-400" />}
          <span>{freeStudyMode ? 'Free Study' : 'Sequential'}</span>
        </button>
      </div>

      {selectedLanguage.units.map((unit, unitIdx) => {
        const unitLessons = unit.lessons || [];
        const completedCount = unitLessons.filter(l => completedLessons[l.id]).length;
        const isUnitCompleted = completedCount === unitLessons.length && unitLessons.length > 0;

        // Authentic Duolingo Unit Color Palettes (Exact Video Match: Green #58cc02, Lavender #ce82ff/#a855f7, Cyan #1cb0f6, Orange #ff9600)
        const bannerColorSets = [
          {
            bg: 'bg-[#58cc02]',
            border: 'border-[#46a302]',
            lip: 'border-b-4 border-b-[#46a302]',
            text: 'text-[#58cc02]',
            nodeClass: 'duo-node-green',
            btnText: 'text-[#58cc02]',
            hex: '#58cc02',
            name: 'green'
          },
          {
            bg: 'bg-[#b764f5]',
            border: 'border-[#9041c9]',
            lip: 'border-b-4 border-b-[#9041c9]',
            text: 'text-[#b764f5]',
            nodeClass: 'duo-node-purple',
            btnText: 'text-[#9041c9]',
            hex: '#ce82ff',
            name: 'purple'
          },
          {
            bg: 'bg-[#1cb0f6]',
            border: 'border-[#148bc5]',
            lip: 'border-b-4 border-b-[#148bc5]',
            text: 'text-[#1cb0f6]',
            nodeClass: 'duo-node-blue',
            btnText: 'text-[#1cb0f6]',
            hex: '#1cb0f6',
            name: 'blue'
          },
          {
            bg: 'bg-[#ff9600]',
            border: 'border-[#cc7800]',
            lip: 'border-b-4 border-b-[#cc7800]',
            text: 'text-[#ff9600]',
            nodeClass: 'duo-node-orange',
            btnText: 'text-[#e08500]',
            hex: '#ff9600',
            name: 'orange'
          },
          {
            bg: 'bg-[#ff4b4b]',
            border: 'border-[#d92b2b]',
            lip: 'border-b-4 border-b-[#d92b2b]',
            text: 'text-[#ff4b4b]',
            nodeClass: 'duo-node-red',
            btnText: 'text-[#ff4b4b]',
            hex: '#ff4b4b',
            name: 'red'
          },
          {
            bg: 'bg-[#00cd9c]',
            border: 'border-[#009c76]',
            lip: 'border-b-4 border-b-[#009c76]',
            text: 'text-[#00cd9c]',
            nodeClass: 'duo-node-teal',
            btnText: 'text-[#00a880]',
            hex: '#00cd9c',
            name: 'teal'
          },
          {
            bg: 'bg-[#6366f1]',
            border: 'border-[#4648c7]',
            lip: 'border-b-4 border-b-[#4648c7]',
            text: 'text-[#6366f1]',
            nodeClass: 'duo-node-indigo',
            btnText: 'text-[#6366f1]',
            hex: '#6366f1',
            name: 'indigo'
          },
          {
            bg: 'bg-[#ec4899]',
            border: 'border-[#c72877]',
            lip: 'border-b-4 border-b-[#c72877]',
            text: 'text-[#ec4899]',
            nodeClass: 'duo-node-pink',
            btnText: 'text-[#ec4899]',
            hex: '#ec4899',
            name: 'pink'
          }
        ];
        const unitTheme = bannerColorSets[unitIdx % bannerColorSets.length];

        return (
          <div key={unit.id} id={`unit-banner-${unit.id}`} className="relative scroll-mt-24">
            {/* Duolingo Unit Header Banner (Extruded 3D Lip + Right Guidebook Notebook Split) */}
            <div className={`rounded-2xl text-white shadow-md relative overflow-hidden transition-all w-full max-w-full ${unitTheme.bg} ${unitTheme.lip} flex items-stretch justify-between`}>
              <div className="min-w-0 px-4 py-3.5 sm:px-5 sm:py-4 flex-1">
                <p className="text-[11px] font-black uppercase tracking-wider text-white/80">
                  SECTION {Math.floor(unitIdx / 3) + 1}, UNIT {unitIdx + 1}
                </p>
                <h2 className="text-base sm:text-lg font-black mt-0.5 leading-snug break-words">
                  {unit.title.includes(':') ? unit.title.split(':')[1].trim() : unit.title}
                </h2>
              </div>

              {/* Guidebook Notebook Button with Full-Height Vertical Divider */}
              <button
                onClick={() => {
                  sounds.playPop();
                  onOpenGuidebook(unit);
                }}
                className="px-4 sm:px-5 border-l-2 border-black/10 hover:bg-black/10 transition cursor-pointer flex items-center justify-center text-white active:scale-95 shrink-0"
                title="Open Unit Guidebook"
                aria-label="Open Unit Guidebook"
              >
                <BookOpen className="w-6 h-6 stroke-[2.5]" />
              </button>
            </div>

            {/* Stepping Stones S-Curve Path (no stacking context so only the open popover row sits above the nav bar) */}
            <div className="pt-16 pb-4 relative flex flex-col items-center gap-12 sm:gap-11 w-full overflow-visible">
              {unitLessons.map((lesson, lessonIdx) => {
                const isCompleted = !!completedLessons[lesson.id];
                const isPrevCompleted = lessonIdx === 0
                  ? (unitIdx === 0 || !!completedLessons[selectedLanguage.units[unitIdx - 1]?.lessons?.slice(-1)[0]?.id])
                  : !!completedLessons[unitLessons[lessonIdx - 1]?.id];

                const isCurrent = !isCompleted && isPrevCompleted;
                const isStrictLocked = !isCompleted && !isPrevCompleted;
                const isLocked = !freeStudyMode && isStrictLocked;

                // S-curve winding offsets matching Duolingo path geometry
                const offsets = ['translate-x-0', '-translate-x-12 sm:-translate-x-16', 'translate-x-0', 'translate-x-12 sm:translate-x-16'];
                const offsetClass = offsets[lessonIdx % 4];

                const isPopoverOpen = selectedNode?.lesson.id === lesson.id;

                // Open popover dynamically based on viewport headroom and position within unit
                const openAbove = isPopoverOpen && selectedNode?.preferAbove !== undefined
                  ? selectedNode.preferAbove
                  : lessonIdx >= Math.max(2, unitLessons.length - 1);

                // Exact matching caret alignment relative to centered popover card
                const caretPositionClass = (lessonIdx % 4 === 1)
                  ? 'left-[calc(50%-3rem)] sm:left-[calc(50%-4rem)]'
                  : (lessonIdx % 4 === 3)
                  ? 'left-[calc(50%+3rem)] sm:left-[calc(50%+4rem)]'
                  : 'left-1/2 -translate-x-1/2';

                // Dynamic icon based on lesson type & index
                const isExam = lessonIdx === unitLessons.length - 1;
                const isListening = lessonIdx % 3 === 1;
                const isReading = lessonIdx % 3 === 2;

                return (
                  <div
                    key={lesson.id}
                    id={`lesson-row-${lesson.id}`}
                    className={`relative w-full flex flex-col items-center justify-center ${
                      isPopoverOpen ? 'z-50' : isCurrent && !selectedNode ? 'z-30' : 'z-20'
                    }`}
                  >
                    {/* Node container with zigzag translation offset */}
                    <div
                      id={isCurrent ? 'active-lesson-node' : `lesson-node-${lesson.id}`}
                      className={`relative flex items-center justify-center transition-transform ${offsetClass}`}
                    >
                      {/* Side Companion Mascot Silhouette (Exact Duolingo S-Curve Placement on Mobile & Desktop) */}
                      {lessonIdx === 2 && (
                        <div className={`flex absolute left-[calc(100%+1.35rem)] sm:left-[calc(100%+2.25rem)] -top-2 z-10 flex-col items-center select-none transition pointer-events-none ${
                          isUnitCompleted ? 'opacity-100' : 'opacity-45 grayscale'
                        }`}>
                          <div className="relative flex flex-col items-center">
                            <Mascot mood={isUnitCompleted ? 'cheering' : 'idle'} size={48} className="sm:hidden" outfit={equippedOutfit} />
                            <Mascot mood={isUnitCompleted ? 'cheering' : 'idle'} size={54} className="hidden sm:flex" outfit={equippedOutfit} />
                            <div className={`w-10 sm:w-12 h-2.5 sm:h-3 rounded-full -mt-1.5 ${isDark ? 'bg-[#1d2c33]' : 'bg-slate-200/80'}`} />
                          </div>
                          <div className={`flex items-center gap-1 mt-1 text-[10px] sm:text-xs ${isUnitCompleted ? 'text-[#ffc800]' : 'text-slate-500'}`}>
                            <span>★</span><span>★</span><span>★</span>
                          </div>
                        </div>
                      )}

                      {/* Floating Duolingo START Bubble (ONLY when current and NO popover is open!) */}
                      {isCurrent && !selectedNode && (
                        <div className="absolute -top-[52px] z-30 animate-bounce-subtle flex flex-col items-center pointer-events-none">
                          <div className={`px-3 py-1 rounded-xl font-black text-[11px] uppercase tracking-wider shadow-md border-2 leading-tight ${
                            isDark
                              ? 'bg-[#18262d] border-[#38464f]'
                              : 'bg-white border-slate-200'
                          } ${unitTheme.text}`}>
                            START
                          </div>
                          <div className={`w-2 h-2 rotate-45 -mt-1 border-r-2 border-b-2 ${
                            isDark
                              ? 'bg-[#18262d] border-[#38464f]'
                              : 'bg-white border-slate-200'
                          }`} />
                        </div>
                      )}

                      {/* 3D Isometric True-Ellipse Puck + Exact Concentric 6-Segment Ring */}
                      <div className="relative w-[70px] h-[64px] flex items-start justify-center">
                        {isCurrent && <DuoOrbitRing color={unitTheme.hex} />}

                        <button
                          onClick={() => handleNodeClick(lesson, unit)}
                          className={`lesson-node-btn duo-node-base ${
                            isLocked ? 'duo-node-locked' : `${unitTheme.nodeClass} text-white`
                          } w-[70px] h-[56px] relative z-20`}
                          title={`${lesson.title} ${isLocked ? '(Click to unlock or study)' : ''}`}
                        >
                          {isCompleted ? (
                            <DuoFilledCheck className="w-8 h-8" />
                          ) : isCurrent ? (
                            isExam ? (
                              <DuoFilledTrophy className="w-8 h-8" />
                            ) : isListening ? (
                              <DuoFilledHeadphones className="w-8 h-8" />
                            ) : (
                              <DuoFilledStar className="w-9 h-9" />
                            )
                          ) : isListening ? (
                            <DuoFilledHeadphones className="w-7 h-7" />
                          ) : isExam ? (
                            <DuoFilledTrophy className="w-7 h-7" />
                          ) : isReading ? (
                            <DuoFilledBook className="w-7 h-7" />
                          ) : (
                            <DuoFilledStar className="w-8 h-8" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Iconic Duolingo Lesson Popover Card (Centered & Never Bleeds) */}
                    {isPopoverOpen && (
                      <div
                        className={`lesson-popover-card absolute left-1/2 -translate-x-1/2 z-50 w-[310px] max-w-[calc(100vw-2rem)] select-none pointer-events-auto ${
                          openAbove ? 'bottom-[calc(100%+20px)]' : 'top-[calc(100%+20px)]'
                        }`}
                      >
                        {/* Top caret pointing UP at node when popover is below */}
                        {!openAbove && (
                          <div
                            className={`w-4 h-4 ${unitTheme.bg} rotate-45 absolute -top-2 ${caretPositionClass} z-10`}
                          />
                        )}

                        {/* Popover Card Body */}
                        <div className={`${unitTheme.bg} ${unitTheme.lip} text-white rounded-2xl p-4 sm:p-5 shadow-2xl relative z-20 space-y-3`}>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="text-base sm:text-lg font-black leading-snug text-white">
                                {lesson.title}
                              </h3>
                              <p className="text-xs font-bold text-white/85 mt-0.5">
                                {isLocked
                                  ? 'Skip ahead by passing this test'
                                  : `Lesson ${lessonIdx + 1} of ${unitLessons.length}`}
                              </p>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedNode(null);
                                onOpenGuidebook(unit);
                              }}
                              className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer shrink-0"
                              title="View Unit Guidebook"
                              aria-label="View Unit Guidebook"
                            >
                              <BookOpen className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Locked -> Test to Jump vs Unlocked -> Start/Practice */}
                          {isLocked ? (
                            <button
                              onClick={() => {
                                setSelectedNode(null);
                                onStartLesson(lesson, unit, { isJumpTest: true });
                              }}
                              className={`w-full py-3 px-5 rounded-2xl btn-popover-white font-black text-sm uppercase tracking-wider ${unitTheme.btnText} cursor-pointer flex items-center justify-center gap-2`}
                            >
                              <Unlock className="w-4 h-4" />
                              <span>TEST TO JUMP HERE</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setSelectedNode(null);
                                onStartLesson(lesson, unit);
                              }}
                              className={`w-full py-3 px-5 rounded-2xl btn-popover-white font-black text-sm uppercase tracking-wider ${unitTheme.btnText} cursor-pointer flex items-center justify-center gap-2`}
                            >
                              <span>{isCompleted ? 'PRACTICE +10 XP' : `START +${lesson.xp || 20} XP`}</span>
                            </button>
                          )}
                        </div>

                        {/* Bottom caret pointing DOWN at node when popover is above */}
                        {openAbove && (
                          <div
                            className={`w-4 h-4 ${unitTheme.bg} rotate-45 absolute -bottom-2 ${caretPositionClass} z-10`}
                          />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Inline End-of-Unit Treasure Chest directly on the S-Curve (frame_151s match) */}
              <div className="relative z-10 pt-1 flex justify-center w-full">
                {(() => {
                  const isClaimed = !!completedLessons[`chest_${unit.id}`];
                  const chestOffset = ['translate-x-0', '-translate-x-12 sm:-translate-x-16', 'translate-x-0', 'translate-x-12 sm:translate-x-16'][unitLessons.length % 4];
                  return (
                    <button
                      onClick={() => {
                        if (isUnitCompleted && !isClaimed) {
                          sounds.playFanfare();
                          onClaimChest(unit.id);
                        }
                      }}
                      disabled={!isUnitCompleted || isClaimed}
                      title={isClaimed ? 'Unit Reward Claimed (+50 Gems)' : isUnitCompleted ? 'Tap to Claim +50 Gems!' : 'Finish all lessons in this unit to open'}
                      className={`group relative flex flex-col items-center justify-center transition-all ${chestOffset} ${
                        isUnitCompleted && !isClaimed
                          ? 'cursor-pointer hover:scale-110 active:scale-95'
                          : 'cursor-default'
                      }`}
                    >
                      {isUnitCompleted && !isClaimed && (
                        <span className="mb-1 px-2.5 py-0.5 rounded-full bg-[#ff9600] text-white text-[10px] font-black uppercase tracking-wider shadow animate-bounce">
                          Claim +50 💎
                        </span>
                      )}
                      <div className={`p-2 rounded-2xl transition ${
                        isUnitCompleted && !isClaimed
                          ? 'ring-2 ring-[#ffc800]/60 bg-[#ffc800]/10 shadow-lg'
                          : isClaimed
                          ? 'opacity-50'
                          : 'opacity-70'
                      }`}>
                        <DuolingoChestGraphic isClaimed={isClaimed} isUnitCompleted={isUnitCompleted} />
                      </div>
                      <span className={`text-[10px] font-black uppercase tracking-wider mt-0.5 ${
                        isClaimed ? 'text-slate-500' : isUnitCompleted ? 'text-[#ff9600]' : 'text-slate-500'
                      }`}>
                        {isClaimed ? 'Claimed ✓' : '+50 💎'}
                      </span>
                    </button>
                  );
                })()}
              </div>

            </div>

            {/* Duolingo Section / Topic Divider */}
            {unitIdx < selectedLanguage.units.length - 1 && (
              <div className="w-full flex items-center gap-4 my-4 text-slate-500">
                <div className={`flex-1 h-px ${isDark ? 'bg-[#2b3e48]' : 'bg-slate-200'}`} />
                <span className="text-xs font-black text-slate-400 tracking-wider uppercase text-center">
                  {selectedLanguage.units[unitIdx + 1].title.includes(':')
                    ? selectedLanguage.units[unitIdx + 1].title.split(':')[1].trim()
                    : selectedLanguage.units[unitIdx + 1].title}
                </span>
                <div className={`flex-1 h-px ${isDark ? 'bg-[#2b3e48]' : 'bg-slate-200'}`} />
              </div>
            )}

          </div>
        );
      })}

      {/* Duolingo Course Completion Milestone Trophy */}
      <div className={`relative mt-8 p-6 sm:p-8 rounded-3xl shadow-xl border-2 text-center space-y-4 overflow-hidden ${
        isDark
          ? 'bg-gradient-to-br from-[#18262d] to-[#131f24] text-white border-[#38464f]'
          : 'bg-gradient-to-br from-amber-50 via-white to-emerald-50 text-slate-800 border-slate-200'
      }`}>
        <div className="flex justify-center -mt-12 sm:-mt-14">
          <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-[#ffc800] to-[#ffd900] border-4 shadow-xl flex items-center justify-center text-4xl sm:text-5xl animate-bounce ${
            isDark ? 'border-[#18262d]' : 'border-white'
          }`}>
            🏆
          </div>
        </div>
        <div>
          <span className="text-[11px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-[#58cc02]/20 text-[#58cc02]">
            {isCourseGraduated ? 'Course Completed! ✓' : 'Course Milestone'}
          </span>
          <h3 className="text-2xl sm:text-3xl font-black mt-2 text-slate-900 dark:text-white">
            {selectedLanguage.name} Champion
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-300 font-semibold max-w-md mx-auto mt-1 leading-relaxed">
            {isCourseGraduated
              ? `You've completed every milestone unit in ${selectedLanguage.name}! Keep practicing to stay sharp.`
              : `Complete units in ${selectedLanguage.name} to unlock the permanent Course Champion Trophy!`}
          </p>
        </div>
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <div className={`px-6 py-3 rounded-2xl border text-xs font-black uppercase tracking-wider flex items-center gap-2 ${
            isDark ? 'bg-[#20333d] border-[#2b3e48] text-slate-300' : 'bg-white border-slate-200 text-slate-600'
          }`}>
            <Sparkles className="w-4 h-4 text-[#ffc800]" />
            <span>{completedCourseLessonsCount} / {courseLessons.length} Lessons Finished</span>
          </div>
        </div>
      </div>

      {/* Floating Scroll to Active Node Button (shown when active lesson is off-screen) */}
      {scrollDir && (
        <button
          onClick={scrollToActiveNode}
          aria-label={scrollDir === 'up' ? 'Jump up to current lesson' : 'Jump down to current lesson'}
          className={`fixed bottom-20 lg:bottom-8 right-4 lg:right-8 z-30 w-12 h-12 rounded-full border-2 text-[#1cb0f6] hover:border-[#1cb0f6] flex items-center justify-center shadow-2xl transition hover:scale-110 active:scale-95 cursor-pointer ${
            isDark
              ? 'bg-[#18262d] border-[#2b3e48] hover:text-white'
              : 'bg-white border-slate-200 hover:bg-sky-50'
          }`}
          title={scrollDir === 'up' ? 'Jump up to current lesson' : 'Jump down to current lesson'}
        >
          {scrollDir === 'up' ? (
            <ChevronUp className="w-6 h-6 stroke-[3]" />
          ) : (
            <ChevronDown className="w-6 h-6 stroke-[3]" />
          )}
        </button>
      )}

    </div>
  );
}

