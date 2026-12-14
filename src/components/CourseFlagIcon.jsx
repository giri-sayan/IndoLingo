import React from 'react';

/**
 * Renders a crisp SVG Indian tricolor flag for Hindi/India (avoiding Windows Chrome/Opera "IN" emoji text fallback)
 * and clean native emoji badges for regional scripts.
 */
export default function CourseFlagIcon({ language, className = 'w-6 h-4', emojiClassName = 'text-xl leading-none' }) {
  if (language?.id === 'hindi' || language?.flagEmoji === '🇮🇳' || !language?.flagEmoji) {
    return (
      <svg viewBox="0 0 900 600" className={`${className} rounded-[3px] overflow-hidden shadow-xs shrink-0`} aria-hidden="true">
        <rect width="900" height="200" fill="#FF9933" />
        <rect y="200" width="900" height="200" fill="#FFFFFF" />
        <rect y="400" width="900" height="200" fill="#138808" />
        <circle cx="450" cy="300" r="80" fill="none" stroke="#000080" strokeWidth="10" />
        <circle cx="450" cy="300" r="16" fill="#000080" />
      </svg>
    );
  }
  return <span className={`${emojiClassName} shrink-0`} aria-hidden="true">{language.flagEmoji}</span>;
}
