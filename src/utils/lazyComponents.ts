import { defineAsyncComponent } from 'vue';

// Configuration pour le lazy loading des composants
export const lazyLoadComponent = (componentPath: string) => {
  return defineAsyncComponent({
    loader: () => import(`../components/${componentPath}.vue`),
    delay: 200,
    timeout: 5000,
    loadingComponent: () => import('../components/LoadingSpinner.vue'),
    errorComponent: () => import('../components/ErrorComponent.vue'),
    suspensible: true
  });
};

// Configuration pour le lazy loading des vues
export const lazyLoadView = (viewPath: string) => {
  return defineAsyncComponent({
    loader: () => import(`../views/${viewPath}.vue`),
    delay: 200,
    timeout: 5000,
    loadingComponent: () => import('../components/LoadingSpinner.vue'),
    errorComponent: () => import('../components/ErrorComponent.vue'),
    suspensible: true
  });
};