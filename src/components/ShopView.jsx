import React from 'react';
import { Heart, Shield, Check, Store } from 'lucide-react';
import { sounds } from '../utils/audio';
import Mascot from './Mascot';

export default function ShopView({
  gems,
  hearts,
  streakFreezes = 1,
  onBuyStreakFreeze,
  onRefillHearts,
  onSpendGems,
  equippedOutfit,
  onEquipOutfit,
  unlockedOutfits = ['default'],
  theme = 'light'
}) {
  const isDark = theme === 'dark';

  const outfits = [
    { id: 'default', name: 'Classic Bengal Tiger', desc: 'Sheru in his natural wild glory with royal golden locket.', price: 0, outfitId: 'default' },
    { id: 'shades', name: 'Bollywood Superstar Shades', desc: 'Aviator dark shades for confident dialogue delivery!', price: 120, outfitId: 'shades' },
    { id: 'headphones', name: 'Studio DJ Headphones', desc: 'Premium over-ear stereo headphones for acute listening practice.', price: 130, outfitId: 'headphones' },
    { id: 'chaiwala', name: 'Tapri Chaiwala Apron', desc: 'Authentic red tea stall apron with cutting chai pocket.', price: 150, outfitId: 'chaiwala' },
    { id: 'royal', name: 'Royal Saffron Pagri & Sarpech', desc: 'Regal turban with ruby jewel and peacock plume.', price: 250, outfitId: 'royal' },
    { id: 'kurta', name: 'Khadi Silk White Kurta', desc: 'Hand-loomed festive kurta with golden Nehru buttons.', price: 180, outfitId: 'kurta' },
    { id: 'veshti', name: 'Pattu Veshti & Golden Angavastram (Tamil)', desc: 'Traditional Tamil pure silk dhoti with golden zari border and sacred tilak.', price: 200, outfitId: 'veshti' },
    { id: 'pancha', name: 'Andhra Pancha Kattu & Kanduva (Telugu)', desc: 'Regal Telugu cream silk dhoti with crimson kanduva and Srichurnam tilak.', price: 200, outfitId: 'pancha' },
    { id: 'dhuti', name: 'Bengali Dhuti Panjabi & Uttariyo (Bengali)', desc: 'Festive crimson embroidered silk kurta with cream pleated dhoti.', price: 200, outfitId: 'dhuti' },
    { id: 'peta', name: 'Mysore Royal Peta & Shalya (Kannada)', desc: 'Grand Mysore royal turban with gold kalasa jewel and silk shalya.', price: 220, outfitId: 'peta' },
    { id: 'kasavu', name: 'Kerala Kasavu Mundu & Neriyathu (Malayalam)', desc: 'Pure handloom Kasavu with broad gold zari and sacred sandalwood paste.', price: 200, outfitId: 'kasavu' },
    { id: 'fheta', name: 'Peshwai Puneri Fheta & Chandrakor (Marathi)', desc: 'Royal saffron pleated turban with gold zaree feather and Shivaji crescent tilak.', price: 220, outfitId: 'fheta' },
    { id: 'pagri', name: 'Patiala Shahi Pagri & Turrha (Punjabi)', desc: 'Vibrant royal saffron Patiala turban with upright plume turrha.', price: 220, outfitId: 'pagri' },
    { id: 'kediyu', name: 'Kutch Embroidered Kediyu & Chorno (Gujarati)', desc: 'Traditional colorful Gujarati flared frock kurta with mirror-work accents.', price: 210, outfitId: 'kediyu' }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 pt-3 pb-16 space-y-5">

      {/* Compact Duolingo Shop Header */}
      <div className={`rounded-2xl border-2 p-4 sm:p-5 flex items-center justify-between gap-4 ${
        isDark ? 'bg-[#18262d] border-[#2b3e48]' : 'bg-white border-slate-200'
      }`}>
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[#58cc02] text-white flex items-center justify-center shrink-0 shadow-[0_3px_0_#46a302]">
            <Store className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-tight">
              IndoLingo Shop
            </h1>
            <p className={`text-xs font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Power-ups &amp; outfits
            </p>
          </div>
        </div>

        <div className={`shrink-0 rounded-xl px-3.5 py-2 border-2 text-center ${
          isDark ? 'bg-[#131f24] border-[#2b3e48]' : 'bg-cyan-50 border-cyan-200'
        }`}>
          <p className="text-sm sm:text-base font-black text-[#1cb0f6] flex items-center gap-1.5">
            <span>💎</span>
            <span>{gems}</span>
          </p>
        </div>
      </div>

      {/* Hearts & Streak Freezes */}
      <div className={`rounded-2xl border-2 p-4 sm:p-6 transition-colors ${
        isDark ? 'bg-[#18262d] border-[#2b3e48]' : 'bg-white border-slate-200'
      }`}>
        <h2 className="text-base sm:text-lg font-black flex items-center gap-2 mb-3.5">
          <Heart className="w-5 h-5 text-[#ff4b4b] fill-[#ff4b4b]" />
          <span>Power-Ups &amp; Refills</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Refill Hearts */}
          <div className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-3 ${
            isDark ? 'bg-[#131f24] border-[#2b3e48]' : 'bg-rose-50/40 border-rose-100'
          }`}>
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-[#ff4b4b] text-white flex items-center justify-center shrink-0 shadow-sm">
                <Heart className="w-5 h-5 fill-white" />
              </div>
              <div className="min-w-0">
                <h3 className="font-black text-sm sm:text-base text-slate-900 dark:text-slate-100 truncate">
                  Refill Full Hearts
                </h3>
                <p className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Restore all 5 hearts ({hearts}/5)
                </p>
              </div>
            </div>

            <button
              onClick={onRefillHearts}
              disabled={hearts >= 5 || gems < 20}
              className={`px-4 py-2 rounded-xl font-black text-xs uppercase tracking-wider transition-all shrink-0 ${
                hearts >= 5 || gems < 20
                  ? 'btn-duo-gray'
                  : 'btn-duo-green text-white cursor-pointer'
              }`}
            >
              {hearts >= 5 ? 'FULL' : '20 💎'}
            </button>
          </div>

          {/* Streak Freeze (Buyable up to 2) */}
          <div className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-3 ${
            isDark ? 'bg-[#131f24] border-[#2b3e48]' : 'bg-cyan-50/40 border-cyan-100'
          }`}>
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-[#1cb0f6] text-white flex items-center justify-center shrink-0 shadow-sm">
                <Shield className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-black text-sm sm:text-base text-slate-900 dark:text-slate-100 truncate">
                  Streak Freeze
                </h3>
                <p className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Protects 1 missed day ({streakFreezes}/2)
                </p>
              </div>
            </div>

            <button
              onClick={() => onBuyStreakFreeze?.()}
              disabled={streakFreezes >= 2 || gems < 50}
              className={`px-4 py-2 rounded-xl font-black text-xs uppercase tracking-wider transition-all shrink-0 ${
                streakFreezes >= 2 || gems < 50
                  ? 'btn-duo-gray'
                  : 'btn-duo-blue text-white cursor-pointer'
              }`}
            >
              {streakFreezes >= 2 ? 'MAX (2/2)' : '50 💎'}
            </button>
          </div>
        </div>
      </div>

      {/* Mascot Sheru Wardrobe */}
      <div className={`rounded-2xl border-2 p-4 sm:p-6 transition-colors ${
        isDark ? 'bg-[#18262d] border-[#2b3e48]' : 'bg-white border-slate-200'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-black flex items-center gap-2">
              <Store className="w-5 h-5 text-[#ce82ff]" />
              <span>Sheru's Wardrobe</span>
            </h2>
            <p className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Traditional &amp; modern Indian cultural outfits
            </p>
          </div>
          <span className="text-xs font-black text-[#1cb0f6] flex items-center gap-1">
            <span>💎</span> {gems}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {outfits.map((outfit) => {
            const isEquipped = equippedOutfit === outfit.outfitId;
            const isUnlocked = unlockedOutfits.includes(outfit.outfitId) || outfit.price === 0;

            return (
              <div
                key={outfit.id}
                className={`p-4 rounded-2xl border-2 transition-all flex flex-col justify-between ${
                  isEquipped
                    ? isDark ? 'border-[#58cc02] bg-[#58cc02]/10' : 'border-[#58cc02] bg-emerald-50/50 shadow-sm'
                    : isDark ? 'bg-[#131f24] border-[#2b3e48]' : 'bg-white border-slate-200'
                }`}
              >
                <div className="space-y-2.5">
                  <div className={`flex justify-center p-2.5 rounded-xl ${isDark ? 'bg-[#18262d]' : 'bg-slate-50'}`}>
                    <Mascot mood="happy" size={82} outfit={outfit.outfitId} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                      {outfit.name}
                    </h3>
                    <p className={`text-xs font-semibold mt-0.5 leading-snug ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {outfit.desc}
                    </p>
                  </div>
                </div>

                <div className={`mt-3.5 pt-3 border-t flex items-center justify-between ${isDark ? 'border-[#2b3e48]' : 'border-slate-100'}`}>
                  <span className="font-black text-xs text-[#1cb0f6]">
                    {outfit.price === 0 ? 'FREE' : `${outfit.price} 💎`}
                  </span>

                  {isEquipped ? (
                    <span className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-[#58cc02]/15 text-[#58cc02] flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 stroke-[3]" /> EQUIPPED
                    </span>
                  ) : isUnlocked ? (
                    <button
                      onClick={() => {
                        sounds.playPop();
                        onEquipOutfit(outfit.outfitId);
                      }}
                      className="px-4 py-2 rounded-xl font-black text-xs uppercase tracking-wider btn-duo-blue text-white cursor-pointer"
                    >
                      EQUIP
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        if (gems >= outfit.price) {
                          sounds.playFanfare();
                          onSpendGems(outfit.price, outfit.outfitId);
                        } else {
                          sounds.playWrong();
                        }
                      }}
                      disabled={gems < outfit.price}
                      className={`px-4 py-2 rounded-xl font-black text-xs uppercase tracking-wider ${
                        gems >= outfit.price ? 'btn-duo-green text-white cursor-pointer' : 'btn-duo-gray'
                      }`}
                    >
                      BUY
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
