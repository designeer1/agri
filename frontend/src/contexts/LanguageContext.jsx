import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';

const DEFAULT_TRANSLATIONS = {
  "app.title": "YieldAI",
  "nav.dashboard": "Dashboard",
  "nav.myFarm": "My Farm",
  "nav.mlCrop": "ML Crop Advisor",
  "nav.cropAdvisor": "Crop Advisor",
  "nav.plantScanner": "Plant Scanner",
  "nav.plantHealth": "Plant Health",
  "nav.soilTracker": "Soil Tracker",
  "nav.diseaseAnalyser": "Disease Analyser",
  "nav.yieldPredictor": "Yield Predictor",
  "nav.weather": "Weather",
  "nav.irrigation": "Irrigation",
  "nav.market": "Market Prices",
  "nav.schemes": "Govt Schemes",
  "nav.voiceAssistant": "Voice Assistant",
  "nav.profile": "Profile",
  "nav.logout": "Logout",
  "admin.dashboard": "Admin Dashboard",
  "admin.farmers": "Farmers",
  "admin.analytics": "Analytics",
  "admin.aiTools": "AI Tools",
  "admin.voiceAgents": "Voice Agents",
  "admin.plantHealth": "Plant Health",
  "admin.soilTracker": "Soil Tracker",
  "admin.diseaseAnalyser": "Disease Analyser",
  "admin.yieldPredictor": "Yield Predictor",
  "admin.mlCropAdvisor": "ML Crop Advisor",
  "admin.weather": "Weather",
  "admin.irrigation": "Irrigation",
  "admin.market": "Market",
  "admin.schemes": "Schemes",
  "admin.billing": "Billing",
  "admin.reports": "Reports",
  "admin.notifications": "Notifications",
  "admin.settings": "Settings",
  "common.loading": "Loading...",
  "common.error": "Error",
  "common.save": "Save",
  "common.cancel": "Cancel",
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem('appLang') || 'en');
  const [translations, setTranslations] = useState(DEFAULT_TRANSLATIONS);
  const [loading, setLoading] = useState(false);

  // Load translations for a given language (can be from static JSON or API)
  const loadTranslations = useCallback(async (language) => {
    if (language === 'en') {
      setTranslations(DEFAULT_TRANSLATIONS);
      return;
    }
    setLoading(true);
    try {
      // Attempt to load from local JSON file (e.g., /locales/hi.json)
      const response = await fetch(`/locales/${language}.json`);
      if (response.ok) {
        const data = await response.json();
        setTranslations(data);
      } else {
        // Fallback to dynamic API (MyMemory)
        console.warn(`No static file for ${language}, using API fallback`);
        const dynamicTrans = await fetchDynamicTranslations(language);
        setTranslations(dynamicTrans);
      }
    } catch (error) {
      console.error('Failed to load translations', error);
      toast.error(`Could not load ${language}. Using English fallback.`);
      setTranslations(DEFAULT_TRANSLATIONS);
    } finally {
      setLoading(false);
    }
  }, []);

  // Optional: dynamic translation via MyMemory (only for missing keys)
  const fetchDynamicTranslations = async (targetLang) => {
    // You can implement a bulk translation API call here
    // For now, just return default (or call MyMemory for each key)
    // We'll keep it simple: return default + translate only nav items as example
    const translated = { ...DEFAULT_TRANSLATIONS };
    // Translate all string values (naive, but works for demo)
    for (const [key, value] of Object.entries(DEFAULT_TRANSLATIONS)) {
      if (typeof value === 'string') {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(value)}&langpair=en|${targetLang}`;
        const res = await fetch(url);
        const data = await res.json();
        translated[key] = data.responseData.translatedText || value;
      }
    }
    return translated;
  };

  const setLang = async (newLang) => {
    if (newLang === lang) return;
    localStorage.setItem('appLang', newLang);
    await loadTranslations(newLang);
    setLangState(newLang);
    toast.success(`Language changed to ${newLang.toUpperCase()}`);
  };

  // Load initial translations
  useEffect(() => {
    loadTranslations(lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const t = (key) => translations[key] || DEFAULT_TRANSLATIONS[key] || key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, loading }}>
      {children}
    </LanguageContext.Provider>
  );
}


export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
}