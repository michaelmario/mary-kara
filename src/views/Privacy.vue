<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { ref } from 'vue';

const { t } = useI18n();
const currentDate = ref(new Date().toLocaleDateString());
</script>

<template>
  <div class="privacy-container">
    <h1>{{ t('privacy.title') }}</h1>
    <p class="last-updated">{{ t('privacy.lastUpdated') }}: {{ currentDate }}</p>

    <div class="privacy-section">
      <h2>{{ t('privacy.dataCollection.title') }}</h2>
      <p>{{ t('privacy.dataCollection.description') }}</p>
      <ul>
        <li>{{ t('privacy.dataCollection.item1') }}</li>
        <li>{{ t('privacy.dataCollection.item2') }}</li>
        <li>{{ t('privacy.dataCollection.item3') }}</li>
        <li>{{ t('privacy.dataCollection.item4') }}</li>
      </ul>
    </div>

    <div class="privacy-section">
      <h2>{{ t('privacy.dataPurpose.title') }}</h2>
      <p>{{ t('privacy.dataPurpose.description') }}</p>
      <ul>
        <li>{{ t('privacy.dataPurpose.item1') }}</li>
        <li>{{ t('privacy.dataPurpose.item2') }}</li>
        <li>{{ t('privacy.dataPurpose.item3') }}</li>
      </ul>
    </div>

    <div class="privacy-section">
      <h2>{{ t('privacy.dataRetention.title') }}</h2>
      <p>{{ t('privacy.dataRetention.description') }}</p>
    </div>

    <div class="privacy-section">
      <h2>{{ t('privacy.userRights.title') }}</h2>
      <p>{{ t('privacy.userRights.description') }}</p>
      <ul>
        <li>{{ t('privacy.userRights.item1') }}</li>
        <li>{{ t('privacy.userRights.item2') }}</li>
        <li>{{ t('privacy.userRights.item3') }}</li>
        <li>{{ t('privacy.userRights.item4') }}</li>
      </ul>
    </div>

    <div class="privacy-section">
      <h2>{{ t('privacy.cookies.title') }}</h2>
      <p>{{ t('privacy.cookies.description') }}</p>
    </div>

    <div class="privacy-section">
      <h2>{{ t('privacy.contact.title') }}</h2>
      <p>{{ t('privacy.contact.description') }}</p>
      <p>Email: privacy@karaokeapp.com</p>
    </div>
  </div>
</template>

<style scoped>
.privacy-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  color: var(--color-text);
}

h1 {
  font-size: 2rem;
  margin-bottom: 1rem;
  color: var(--color-heading);
}

h2 {
  font-size: 1.5rem;
  margin-top: 2rem;
  margin-bottom: 1rem;
  color: var(--color-heading);
}

.last-updated {
  font-style: italic;
  margin-bottom: 2rem;
  color: var(--color-text-light);
}

.privacy-section {
  margin-bottom: 2rem;
}

ul {
  padding-left: 1.5rem;
}

li {
  margin-bottom: 0.5rem;
}

@media (max-width: 768px) {
  .privacy-container {
    padding: 1rem;
  }
  
  h1 {
    font-size: 1.75rem;
  }
  
  h2 {
    font-size: 1.25rem;
  }
}
</style>