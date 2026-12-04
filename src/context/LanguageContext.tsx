import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Language, translations } from '../i18n/translations';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const setGoogleTransCookie = (langCode: string) => {
  const host = window.location.hostname;
  const parts = host.split('.');
  const rootDomain = parts.length >= 2 ? `.${parts.slice(-2).join('.')}` : '';

  if (langCode === 'en') {
    const expired = 'Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie = `googtrans=; expires=${expired}; path=/`;
    if (host) document.cookie = `googtrans=; expires=${expired}; path=/; domain=${host}`;
    if (rootDomain) document.cookie = `googtrans=; expires=${expired}; path=/; domain=${rootDomain}`;
    return;
  }

  const value = `/en/${langCode}`;
  document.cookie = `googtrans=${value}; path=/`;
  if (host && host !== 'localhost') {
    document.cookie = `googtrans=${value}; path=/; domain=${host}`;
  }
  if (rootDomain && host !== 'localhost') {
    document.cookie = `googtrans=${value}; path=/; domain=${rootDomain}`;
  }
};

const applyGoogleCombo = (langCode: string): boolean => {
  const select = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
  if (!select) return false;

  const targetValue = langCode === 'en' ? '' : langCode;
  if (select.value !== targetValue) {
    select.value = targetValue;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  } else if (langCode !== 'en') {
    // Re-trigger for newly rendered SPA views while keeping the same non-English language
    select.value = '';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    window.setTimeout(() => {
      const s = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
      if (s) {
        s.value = targetValue;
        s.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }, 60);
  }
  return true;
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('animex_lang') as Language;
      if (saved) return saved;
    } catch (e) {}
    return 'en';
  });

  const triggerGoogleTranslateWithRetry = useCallback((langCode: string, attempts = 15) => {
    setGoogleTransCookie(langCode);
    if (applyGoogleCombo(langCode)) return;
    if (attempts <= 0) return;

    let remaining = attempts;
    const interval = window.setInterval(() => {
      remaining -= 1;
      if (applyGoogleCombo(langCode) || remaining <= 0) {
        window.clearInterval(interval);
      }
    }, 300);
  }, []);

  const setLanguage = (lang: Language) => {
    const prevLang = language;
    setLanguageState(lang);
    try {
      localStorage.setItem('animex_lang', lang);
    } catch (e) {}

    if (lang === 'en') {
      setGoogleTransCookie('en');

      // Click Google Translate internal restore button if mounted
      const bannerFrame = document.querySelector('iframe.goog-te-banner-frame, iframe.VIpgJd-ZVi9od-ORHb-OEVmcd') as HTMLIFrameElement | null;
      try {
        const restoreBtn = bannerFrame?.contentDocument?.querySelector("button[id*='restore'], a[id*='restore']") as HTMLElement | null;
        if (restoreBtn) restoreBtn.click();
      } catch (e) {}

      applyGoogleCombo('en');

      // If Google Translate had modified page DOM (<html class="translated-ltr">), clean reload restores 100% pure English
      const wasTranslated =
        prevLang !== 'en' ||
        document.documentElement.classList.contains('translated-ltr') ||
        document.documentElement.classList.contains('translated-rtl');

      if (wasTranslated) {
        window.setTimeout(() => {
          window.location.reload();
        }, 80);
      }
      return;
    }

    window.setTimeout(() => {
      triggerGoogleTranslateWithRetry(lang, 15);
    }, 120);
  };

  useEffect(() => {
    if (language === 'en') {
      setGoogleTransCookie('en');
    } else {
      triggerGoogleTranslateWithRetry(language, 20);
    }
  }, []);

  // Re-apply translation whenever language or SPA tab/route changes while a non-English language is selected
  useEffect(() => {
    if (language === 'en') return;

    const timer = window.setTimeout(() => {
      triggerGoogleTranslateWithRetry(language, 15);
    }, 120);

    const handleRouteChange = () => {
      window.setTimeout(() => {
        applyGoogleCombo(language);
      }, 180);
    };

    window.addEventListener('animex-route-change', handleRouteChange);
    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('animex-route-change', handleRouteChange);
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
  }, [language, triggerGoogleTranslateWithRetry]);

  const t = (key: string): string => {
    if (translations[key] && translations[key][language]) {
      return translations[key][language]!;
    }
    if (translations[key] && translations[key].en) {
      return translations[key].en!;
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      <React.Fragment key={language}>{children}</React.Fragment>
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
