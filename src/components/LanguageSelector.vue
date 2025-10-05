<template>
  <div class="language-selector">
    <button 
      @click="toggleLanguage" 
      class="lang-btn"
      :title="currentLang === 'en' ? 'Changer en français' : 'Switch to English'"
    >
      {{ currentLang === 'en' ? 'FR' : 'EN' }}
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { setLanguage } from '../utils/i18n';

// Get current language from localStorage or default to French
const currentLang = computed(() => localStorage.getItem('language') || 'fr');

// Toggle between English and French
function toggleLanguage() {
  const newLang = currentLang.value === 'en' ? 'fr' : 'en';
  setLanguage(newLang);
  // Force page reload to apply translations
  window.location.reload();
}
</script>

<style scoped>
.language-selector {
  display: inline-block;
}

.lang-btn {
  background-color: transparent;
  border: 1px solid currentColor;
  border-radius: 4px;
  padding: 4px 8px;
  font-size: 0.8rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s ease;
}

.lang-btn:hover {
  background-color: rgba(128, 128, 128, 0.1);
}
</style>