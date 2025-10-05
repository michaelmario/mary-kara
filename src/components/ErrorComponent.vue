<template>
  <div class="error-container" role="alert">
    <div class="error-icon">⚠️</div>
    <h3>{{ title }}</h3>
    <p>{{ message }}</p>
    <button 
      @click="retry" 
      class="retry-button"
      aria-label="Réessayer"
      tabindex="0"
    >{{ $t('common.retry') }}</button>
  </div>
</template>

<script setup lang="ts">
defineProps({
  title: {
    type: String,
    default: 'Erreur de chargement'
  },
  message: {
    type: String,
    default: 'Un problème est survenu lors du chargement du contenu.'
  }
});

const emit = defineEmits(['retry']);

const retry = () => {
  emit('retry');
};
</script>

<style scoped>
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  text-align: center;
  background-color: rgba(255, 0, 0, 0.05);
  border-radius: 8px;
  margin: 20px 0;
}

.error-icon {
  font-size: 2rem;
  margin-bottom: 10px;
}

h3 {
  margin: 0 0 10px 0;
  color: var(--color-error);
}

p {
  margin: 0 0 15px 0;
}

.retry-button {
  background-color: var(--color-primary);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.retry-button:hover {
  background-color: var(--color-primary-dark);
}
</style>