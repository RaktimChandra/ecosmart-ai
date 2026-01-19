'use client';

import { useState, useEffect } from 'react';
import { translations } from '@/lib/translations';

export function useLanguage() {
  const [currentLang, setCurrentLang] = useState('en');

  useEffect(() => {
    // Load saved language
    const savedLang = localStorage.getItem('ecosmart-language') || 'en';
    setCurrentLang(savedLang);

    // Listen for language changes
    const handleLanguageChange = (e: CustomEvent) => {
      setCurrentLang(e.detail.language);
    };

    window.addEventListener('languageChange', handleLanguageChange as EventListener);
    
    return () => {
      window.removeEventListener('languageChange', handleLanguageChange as EventListener);
    };
  }, []);

  const t = (key: string): string => {
    return translations[currentLang]?.[key] || translations['en']?.[key] || key;
  };

  return { t, currentLang };
}
