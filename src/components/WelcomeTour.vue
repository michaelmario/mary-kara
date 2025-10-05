<template>
  <div v-if="showTour && currentStep" class="welcome-tour">
    <div class="tour-overlay" @click="skipTour"></div>
    <div class="tour-step" :style="currentStepStyle">
      <div class="tour-content">
        <h3>{{ currentStep?.title }}</h3>
        <p>{{ currentStep?.content }}</p>
        <div class="tour-actions">
          <button v-if="currentStepIndex > 0" @click="prevStep" class="btn-secondary">Previous</button>
          <button v-if="currentStepIndex < steps.length - 1" @click="nextStep" class="btn-primary">Next</button>
          <button v-else @click="completeTour" class="btn-primary">Finish</button>
          <button @click="skipTour" class="btn-text">Skip Tour</button>
        </div>
      </div>
      <div class="tour-arrow" :class="currentStep?.arrowPosition || 'bottom'"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// Tour state
const showTour = ref(false);
const currentStepIndex = ref(0);

// Tour steps
const steps = [
  {
    title: 'Welcome to Karaoke Eternal!',
    content: 'This quick tour will help you get started with our app.',
    target: '.hero-section',
    arrowPosition: 'bottom'
  },
  {
    title: 'Song Library',
    content: 'Browse and search for your favorite songs here.',
    target: '.dashboard-grid .dashboard-card:nth-child(1)',
    arrowPosition: 'left'
  },
  {
    title: 'Playlists',
    content: 'Create and manage your karaoke playlists.',
    target: '.dashboard-grid .dashboard-card:nth-child(2)',
    arrowPosition: 'bottom'
  },
  {
    title: 'Events',
    content: 'Join karaoke events and submit your playlist.',
    target: '.dashboard-grid .dashboard-card:nth-child(3)',
    arrowPosition: 'right'
  },
  {
    title: 'Rooms',
    content: 'Create or join a karaoke room to sing with friends.',
    target: '.dashboard-grid .dashboard-card:nth-child(4)',
    arrowPosition: 'top'
  },
  {
    title: 'Profile Settings',
    content: 'Customize your profile and preferences in the profile page.',
    target: 'header .nav-link:last-child',
    arrowPosition: 'bottom'
  }
];

// Computed properties
const currentStep = computed(() => steps[currentStepIndex.value]);
const currentStepStyle = computed(() => {
  if (!currentStep.value || !currentStep.value.target) return {};
  
  const targetEl = document.querySelector(currentStep.value.target);
  if (!targetEl) return {};
  
  const rect = targetEl.getBoundingClientRect();
  const position: { top: string | number; left: string | number } = { top: 0, left: 0 };
  
  switch (currentStep.value?.arrowPosition) {
    case 'top':
      position.top = `${rect.bottom + 10}px`;
      position.left = `${rect.left + rect.width / 2 - 150}px`;
      break;
    case 'bottom':
      position.top = `${rect.top - 150}px`;
      position.left = `${rect.left + rect.width / 2 - 150}px`;
      break;
    case 'left':
      position.top = `${rect.top + rect.height / 2 - 75}px`;
      position.left = `${rect.right + 10}px`;
      break;
    case 'right':
      position.top = `${rect.top + rect.height / 2 - 75}px`;
      position.left = `${rect.left - 310}px`;
      break;
  }
  
  return position;
});

// Tour navigation
const nextStep = () => {
  if (currentStepIndex.value < steps.length - 1) {
    currentStepIndex.value++;
  }
};

const prevStep = () => {
  if (currentStepIndex.value > 0) {
    currentStepIndex.value--;
  }
};

const skipTour = () => {
  showTour.value = false;
  localStorage.setItem('tourCompleted', 'true');
};

const completeTour = () => {
  showTour.value = false;
  localStorage.setItem('tourCompleted', 'true');
};

// Initialize tour
onMounted(() => {
  // Only show tour for new users who haven't completed it
  const tourCompleted = localStorage.getItem('tourCompleted') === 'true';
  if (!tourCompleted) {
    // Delay tour start to ensure DOM is fully loaded
    setTimeout(() => {
      showTour.value = true;
    }, 1000);
  }
});
</script>

<style scoped>
.welcome-tour {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 9999;
  pointer-events: none;
}

.tour-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  pointer-events: auto;
}

.tour-step {
  position: absolute;
  width: 300px;
  pointer-events: auto;
}

.tour-content {
  background-color: var(--surface);
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border: 1px solid var(--border);
}

.tour-content h3 {
  margin-top: 0;
  color: var(--primary);
}

.tour-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 1rem;
}

.btn-primary, .btn-secondary, .btn-text {
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
}

.btn-primary {
  background-color: var(--primary);
  color: white;
  border: none;
}

.btn-secondary {
  background-color: transparent;
  color: var(--primary);
  border: 1px solid var(--primary);
}

.btn-text {
  background-color: transparent;
  color: var(--textLight);
  border: none;
}

.tour-arrow {
  position: absolute;
  width: 0;
  height: 0;
  border: 10px solid transparent;
}

.tour-arrow.top {
  bottom: 100%;
  left: 50%;
  margin-left: -10px;
  border-bottom-color: var(--surface);
}

.tour-arrow.bottom {
  top: 100%;
  left: 50%;
  margin-left: -10px;
  border-top-color: var(--surface);
}

.tour-arrow.left {
  right: 100%;
  top: 50%;
  margin-top: -10px;
  border-right-color: var(--surface);
}

.tour-arrow.right {
  left: 100%;
  top: 50%;
  margin-top: -10px;
  border-left-color: var(--surface);
}
</style>