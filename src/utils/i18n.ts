import { ref, computed } from 'vue';
import en from '../locales/en';
import fr from '../locales/fr';

// Available languages
const languages = {
  en,
  fr
};

// Current language (default to French)
const currentLanguage = ref(localStorage.getItem('language') || 'fr');

// Function to change language
export function setLanguage(lang: 'en' | 'fr') {
  if (languages[lang]) {
    currentLanguage.value = lang;
    localStorage.setItem('language', lang);
  }
}

// Translation function
export function t(key: string): string {
  const lang = languages[currentLanguage.value as keyof typeof languages];
  return lang[key as keyof typeof en] || key;
}

// Current language getter
export const getCurrentLanguage = computed(() => currentLanguage.value);

// Export the translation system
export default {
  t,
  setLanguage,
  getCurrentLanguage
};