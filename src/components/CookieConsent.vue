<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import accessibilityService from '../services/accessibility';

const { t } = useI18n();
const router = useRouter();
const showBanner = ref(false);

// Check if user has already consented
onMounted(() => {
  const hasConsented = localStorage.getItem('cookieConsent');
  if (!hasConsented) {
    showBanner.value = true;
    
    // Configurer la navigation au clavier après le rendu du composant
    setTimeout(() => {
      const container = document.querySelector('.cookie-banner') as HTMLElement;
      if (container) {
        const buttons = Array.from(container.querySelectorAll('button')) as HTMLElement[];
        accessibilityService.setupTabNavigation(buttons);
        
        // Ajouter un gestionnaire pour la touche Échap pour fermer la bannière
        const removeEscHandler = accessibilityService.addEscapeHandler(() => {
          declineCookies();
        });
        
        // Créer un piège à focus pour garder le focus dans la bannière
        const removeFocusTrap = accessibilityService.createFocusTrap(container);
      }
    }, 100);
  }
});

// Accept cookies
const acceptCookies = () => {
  localStorage.setItem('cookieConsent', 'accepted');
  showBanner.value = false;
};

// Decline cookies
const declineCookies = () => {
  localStorage.setItem('cookieConsent', 'declined');
  showBanner.value = false;
};

// Navigate to privacy policy
const goToPrivacyPolicy = () => {
  router.push('/privacy');
};
</script>

<template>
  <div 
    v-if="showBanner" 
    class="cookie-banner" 
    role="alert" 
    aria-live="polite"
    aria-labelledby="cookie-consent-title"
  >
    <div class="cookie-content">
      <p id="cookie-consent-title">{{ t('cookies.message') }}</p>
      <div class="cookie-actions" role="group" aria-label="Options de consentement aux cookies">
        <button 
          @click="acceptCookies" 
          class="accept-button" 
          aria-label="Accepter les cookies"
        >
          {{ t('cookies.accept') }}
        </button>
        <button 
          @click="declineCookies" 
          class="decline-button" 
          aria-label="Refuser les cookies"
        >
          {{ t('cookies.decline') }}
        </button>
        <button 
          @click="goToPrivacyPolicy" 
          class="privacy-button" 
          aria-label="En savoir plus sur notre politique de cookies"
        >
          {{ t('cookies.learnMore') }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cookie-banner {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: var(--color-background-soft);
  padding: 1rem;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  border-top: 1px solid var(--color-border);
}

.cookie-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cookie-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

button {
  padding: 0.5rem 1rem;
  border-radius: 4px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.accept-button {
  background-color: var(--color-primary);
  color: white;
  border: none;
}

.decline-button {
  background-color: transparent;
  border: 1px solid var(--color-border);
  color: var(--color-text);
}

.privacy-button {
  background-color: transparent;
  border: none;
  color: var(--color-primary);
  text-decoration: underline;
}

@media (max-width: 768px) {
  .cookie-content {
    gap: 0.5rem;
  }
  
  .cookie-actions {
    flex-direction: column;
    width: 100%;
  }
  
  button {
    width: 100%;
  }
}
</style>