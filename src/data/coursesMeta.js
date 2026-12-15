// Lightweight course metadata & lazy chunk loaders (avoids bundling all 9 x ~80KB courses upfront)

export const INDIAN_LANGUAGES_META = [
  {
    id: 'hindi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    code: 'hi-IN',
    family: 'Indo-Aryan (Central)',
    region: 'North & Central India, Global Indian Diaspora',
    speakers: '600M+',
    greeting: 'नमस्ते (Namaste)',
    color: 'from-[#58cc02] to-[#46a302]',
    accentColor: '#f97316',
    flagEmoji: '🇮🇳',
    firstChar: 'अ'
  },
  {
    id: 'tamil',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    code: 'ta-IN',
    family: 'Dravidian (Classical)',
    region: 'Tamil Nadu, Puducherry, Sri Lanka, Singapore & Malaysia',
    speakers: '85M+',
    greeting: 'வணக்கம் (Vanakkam)',
    color: 'from-red-500 to-rose-700',
    accentColor: '#e11d48',
    flagEmoji: '🌴',
    firstChar: 'அ'
  },
  {
    id: 'telugu',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    code: 'te-IN',
    family: 'Dravidian (Classical)',
    region: 'Andhra Pradesh, Telangana, Yanam & Rayalaseema',
    speakers: '96M+',
    greeting: 'నమస్కారం (Namaskaram)',
    color: 'from-blue-600 via-indigo-600 to-cyan-700',
    accentColor: '#2563eb',
    flagEmoji: '🏛️',
    firstChar: 'అ'
  },
  {
    id: 'bengali',
    name: 'Bengali',
    nativeName: 'বাংলা',
    code: 'bn-IN',
    family: 'Indo-Aryan (Eastern)',
    region: 'West Bengal, Tripura, Assam & Bangladesh',
    speakers: '275M+ (7th most spoken in the world)',
    greeting: 'নমস্কার (Nomoshkar)',
    color: 'from-[#58cc02] to-[#46a302]',
    accentColor: '#f97316',
    flagEmoji: '🐯',
    firstChar: 'অ'
  },
  {
    id: 'kannada',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    code: 'kn-IN',
    family: 'Dravidian (Classical)',
    region: 'Karnataka & Deccan Plateau',
    speakers: '50M+',
    greeting: 'ನಮಸ್ಕಾರ (Namaskara)',
    color: 'from-[#58cc02] to-[#46a302]',
    accentColor: '#eab308',
    flagEmoji: '🌸',
    firstChar: 'ಅ'
  },
  {
    id: 'malayalam',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    code: 'ml-IN',
    family: 'Dravidian (Classical)',
    region: 'Kerala, Lakshadweep, Mahé & Gulf Diaspora',
    speakers: '38M+',
    greeting: 'നമസ്കാരം (Namaskaram)',
    color: 'from-emerald-500 via-teal-600 to-green-700',
    accentColor: '#059669',
    flagEmoji: '⛵',
    firstChar: 'അ'
  },
  {
    id: 'marathi',
    name: 'Marathi',
    nativeName: 'मराठी',
    code: 'mr-IN',
    family: 'Indo-Aryan (Southern)',
    region: 'Maharashtra, Goa & Western Deccan',
    speakers: '99M+',
    greeting: 'नमस्कार (Namaskar)',
    color: 'from-[#58cc02] to-[#46a302]',
    accentColor: '#ea580c',
    flagEmoji: '🚩',
    firstChar: 'अ'
  },
  {
    id: 'punjabi',
    name: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    code: 'pa-IN',
    family: 'Indo-Aryan (Northwestern)',
    region: 'Punjab, Chandigarh, Delhi, Haryana & Global Diaspora',
    speakers: '125M+',
    greeting: 'ਸਤਿ ਸ਼੍ਰੀ ਅਕਾਲ (Sat Sri Akal)',
    color: 'from-[#58cc02] to-[#46a302]',
    accentColor: '#f59e0b',
    flagEmoji: '🌾',
    firstChar: 'ੳ'
  },
  {
    id: 'gujarati',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    code: 'gu-IN',
    family: 'Indo-Aryan (Western)',
    region: 'Gujarat, Daman & Diu, Dadra & Nagar Haveli & Global Diaspora',
    speakers: '62M+',
    greeting: 'નમસ્તે / જય શ્રી કૃષ્ણ (Namaste / Jai Shri Krishna)',
    color: 'from-[#58cc02] to-[#46a302]',
    accentColor: '#f59e0b',
    flagEmoji: '🦁',
    firstChar: 'અ'
  }
];

const courseCache = new Map();
const roleplayCache = new Map();

const courseLoaders = {
  hindi: () => import('./courses/hindi').then(m => m.HINDI_COURSE),
  tamil: () => import('./courses/tamil').then(m => m.TAMIL_COURSE),
  telugu: () => import('./courses/telugu').then(m => m.TELUGU_COURSE),
  bengali: () => import('./courses/bengali').then(m => m.BENGALI_COURSE),
  kannada: () => import('./courses/kannada').then(m => m.KANNADA_COURSE),
  malayalam: () => import('./courses/malayalam').then(m => m.MALAYALAM_COURSE),
  marathi: () => import('./courses/marathi').then(m => m.MARATHI_COURSE),
  punjabi: () => import('./courses/punjabi').then(m => m.PUNJABI_COURSE),
  gujarati: () => import('./courses/gujarati').then(m => m.GUJARATI_COURSE)
};

const roleplayLoaders = {
  hindi: () => import('./falou/hindi').then(m => m.HINDI_FALOU_CONVERSATIONS),
  tamil: () => import('./falou/tamil').then(m => m.TAMIL_FALOU_CONVERSATIONS),
  telugu: () => import('./falou/telugu').then(m => m.TELUGU_FALOU_CONVERSATIONS),
  bengali: () => import('./falou/bengali').then(m => m.BENGALI_FALOU_CONVERSATIONS),
  kannada: () => import('./falou/kannada').then(m => m.KANNADA_FALOU_CONVERSATIONS),
  malayalam: () => import('./falou/malayalam').then(m => m.MALAYALAM_FALOU_CONVERSATIONS),
  marathi: () => import('./falou/marathi').then(m => m.MARATHI_FALOU_CONVERSATIONS),
  punjabi: () => import('./falou/punjabi').then(m => m.PUNJABI_FALOU_CONVERSATIONS),
  gujarati: () => import('./falou/gujarati').then(m => m.GUJARATI_FALOU_CONVERSATIONS)
};

export function getCourseMeta(langId) {
  return INDIAN_LANGUAGES_META.find(l => l.id === langId) || INDIAN_LANGUAGES_META[0];
}

export function getCachedCourse(langId) {
  return courseCache.get(langId) || null;
}

export async function loadCourse(langId) {
  const safeId = courseLoaders[langId] ? langId : 'hindi';
  if (courseCache.has(safeId)) {
    return courseCache.get(safeId);
  }
  const course = await courseLoaders[safeId]();
  courseCache.set(safeId, course);
  return course;
}

export function getCachedRoleplays(langId) {
  return roleplayCache.get(langId) || null;
}

export async function loadRoleplays(langId) {
  const safeId = roleplayLoaders[langId] ? langId : 'hindi';
  if (roleplayCache.has(safeId)) {
    return roleplayCache.get(safeId);
  }
  const list = await roleplayLoaders[safeId]();
  roleplayCache.set(safeId, list);
  return list;
}
