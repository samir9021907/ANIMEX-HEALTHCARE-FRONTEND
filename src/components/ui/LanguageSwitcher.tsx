import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Globe, ChevronDown, Check, Search } from 'lucide-react';
import { Language } from '../../i18n/translations';

interface LanguageSwitcherProps {
  variant?: 'topbar' | 'header' | 'mobile';
}

const INDIAN_LANGUAGES: { code: Language; label: string; nativeName: string; region: string }[] = [
  { code: 'en', label: 'English', nativeName: 'English', region: 'All India' },
  { code: 'hi', label: 'Hindi', nativeName: 'हिंदी', region: 'North & Central' },
  { code: 'mr', label: 'Marathi', nativeName: 'मराठी', region: 'Maharashtra' },
  { code: 'gu', label: 'Gujarati', nativeName: 'ગુજરાતી', region: 'Gujarat' },
  { code: 'pa', label: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', region: 'Punjab' },
  { code: 'bn', label: 'Bengali', nativeName: 'বাংলা', region: 'West Bengal' },
  { code: 'ta', label: 'Tamil', nativeName: 'தமிழ்', region: 'Tamil Nadu' },
  { code: 'te', label: 'Telugu', nativeName: 'తెలుగు', region: 'AP & Telangana' },
  { code: 'kn', label: 'Kannada', nativeName: 'ಕನ್ನಡ', region: 'Karnataka' },
  { code: 'ml', label: 'Malayalam', nativeName: 'മലയാളം', region: 'Kerala' },
  { code: 'or', label: 'Odia', nativeName: 'ଓଡ଼ିଆ', region: 'Odisha' },
  { code: 'as', label: 'Assamese', nativeName: 'অসমীয়া', region: 'Assam' },
  { code: 'ur', label: 'Urdu', nativeName: 'اردو', region: 'All India' },
  { code: 'bho', label: 'Bhojpuri', nativeName: 'भोजपुरी', region: 'UP & Bihar' },
  { code: 'mai', label: 'Maithili', nativeName: 'मैथिली', region: 'Bihar' },
  { code: 'gom', label: 'Konkani', nativeName: 'कोंकणी', region: 'Goa & Konkan' },
  { code: 'ne', label: 'Nepali', nativeName: 'नेपाली', region: 'Sikkim & North East' },
  { code: 'doi', label: 'Dogri', nativeName: 'डोगरी', region: 'Jammu' },
  { code: 'sd', label: 'Sindhi', nativeName: 'سنڌي', region: 'West India' },
  { code: 'sa', label: 'Sanskrit', nativeName: 'संस्कृतम्', region: 'Classical' },
  { code: 'mni-Mtei', label: 'Manipuri', nativeName: 'মৈতৈলোন্', region: 'Manipur' },
];

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ variant = 'topbar' }) => {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [langSearch, setLangSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentLangObj = INDIAN_LANGUAGES.find(l => l.code === language) || INDIAN_LANGUAGES[0];

  const filteredLanguages = INDIAN_LANGUAGES.filter(l => {
    if (!langSearch.trim()) return true;
    const q = langSearch.toLowerCase();
    return (
      l.label.toLowerCase().includes(q) ||
      l.nativeName.toLowerCase().includes(q) ||
      l.region.toLowerCase().includes(q)
    );
  });

  if (variant === 'mobile') {
    return (
      <div className="w-full pt-2 pb-1 border-t border-slate-100 dark:border-slate-800 notranslate" translate="no">
        <div className="text-xs font-bold text-slate-400 mb-2 px-1 flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5 text-animex-orange-500" />
          <span>All-India Languages ({INDIAN_LANGUAGES.length})</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-56 overflow-y-auto p-1">
          {INDIAN_LANGUAGES.map((lang) => {
            const isSelected = language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                className={`flex items-center justify-between px-2.5 py-2 rounded-xl border text-xs font-bold transition-all gap-1.5 text-left ${
                  isSelected
                    ? 'bg-animex-blue-600 text-white border-animex-blue-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-animex-blue-400'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate">{lang.nativeName}</div>
                  <div className={`text-[9px] truncate ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>{lang.label}</div>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="relative inline-block text-left z-30 notranslate" translate="no" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 rounded-full font-bold transition-all border ${
          variant === 'topbar'
            ? 'text-[11px] px-2.5 py-1 bg-slate-800/80 hover:bg-slate-800 text-slate-200 border-slate-700'
            : 'text-xs px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-animex-orange-500'
        }`}
        aria-label="Select language"
      >
        <Globe className="w-3.5 h-3.5 text-animex-orange-500 shrink-0" />
        <span className="flex items-center gap-1">
          <span>{currentLangObj.nativeName}</span>
          <span className="opacity-75 text-[10px]">({currentLangObj.code.split('-')[0].toUpperCase()})</span>
        </span>
        <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-3 pb-2 border-b border-slate-100 dark:border-slate-800 space-y-2">
            <div className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
              All-India Languages ({INDIAN_LANGUAGES.length})
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={langSearch}
                onChange={e => setLangSearch(e.target.value)}
                placeholder="Search state / language..."
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-8 pr-2.5 py-1.5 text-[11px] text-slate-800 dark:text-white outline-none focus:border-animex-orange-500"
              />
            </div>
          </div>

          <div className="py-1 max-h-72 overflow-y-auto">
            {filteredLanguages.map((lang) => {
              const isSelected = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    setLanguage(lang.code);
                    setIsOpen(false);
                    setLangSearch('');
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-bold transition-colors ${
                    isSelected
                      ? 'bg-animex-blue-50 dark:bg-slate-800 text-animex-blue-600 dark:text-sky-400'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex flex-col items-start min-w-0">
                    <span className="font-extrabold truncate">{lang.nativeName}</span>
                    <span className="text-[10px] text-slate-400 font-normal truncate">
                      {lang.label} • {lang.region}
                    </span>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-animex-blue-600 dark:text-sky-400 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
