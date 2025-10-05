import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import CookieConsent from '../../components/CookieConsent.vue';
import { createRouter, createWebHistory } from 'vue-router';

// Mock des traductions
vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'cookies.message': 'Ce site utilise des cookies',
        'cookies.accept': 'Accepter',
        'cookies.decline': 'Refuser',
        'cookies.learnMore': 'En savoir plus'
      };
      return translations[key] || key;
    }
  })
}));

// Mock du localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value; },
    clear: () => { store = {}; }
  };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });

describe('CookieConsent - Accessibilité', () => {
  let router: any;

  beforeEach(() => {
    localStorageMock.clear();
    router = createRouter({
      history: createWebHistory(),
      routes: [{ path: '/privacy', name: 'Privacy', component: {} }]
    });
    vi.clearAllMocks();
  });

  it('devrait avoir les attributs ARIA appropriés', async () => {
    const wrapper = mount(CookieConsent, {
      global: {
        plugins: [router]
      }
    });

    // Vérifier que la bannière a le rôle alert
    const banner = wrapper.find('.cookie-banner');
    expect(banner.attributes('role')).toBe('alert');
    expect(banner.attributes('aria-live')).toBe('polite');
    expect(banner.attributes('aria-labelledby')).toBeDefined();

    // Vérifier que les boutons ont des attributs aria-label
    const buttons = wrapper.findAll('button');
    buttons.forEach(button => {
      expect(button.attributes('aria-label')).toBeDefined();
    });

    // Vérifier que le groupe de boutons a un rôle et un label
    const actionsGroup = wrapper.find('.cookie-actions');
    expect(actionsGroup.attributes('role')).toBe('group');
    expect(actionsGroup.attributes('aria-label')).toBeDefined();
  });

  it('devrait être navigable au clavier', async () => {
    const wrapper = mount(CookieConsent, {
      global: {
        plugins: [router]
      }
    });

    // Vérifier que les boutons sont focusables
    const buttons = wrapper.findAll('button');
    buttons.forEach(button => {
      expect(button.attributes('tabindex')).toBeDefined();
    });
  });

  it('devrait enregistrer le choix de l\'utilisateur lors du clic sur Accepter', async () => {
    const wrapper = mount(CookieConsent, {
      global: {
        plugins: [router]
      }
    });

    // Simuler un clic sur le bouton Accepter
    await wrapper.find('.accept-button').trigger('click');
    
    // Vérifier que le choix a été enregistré
    expect(localStorageMock.getItem('cookieConsent')).toBe('accepted');
    
    // Vérifier que la bannière est masquée
    expect(wrapper.find('.cookie-banner').exists()).toBe(false);
  });

  it('devrait enregistrer le choix de l\'utilisateur lors du clic sur Refuser', async () => {
    const wrapper = mount(CookieConsent, {
      global: {
        plugins: [router]
      }
    });

    // Simuler un clic sur le bouton Refuser
    await wrapper.find('.decline-button').trigger('click');
    
    // Vérifier que le choix a été enregistré
    expect(localStorageMock.getItem('cookieConsent')).toBe('declined');
    
    // Vérifier que la bannière est masquée
    expect(wrapper.find('.cookie-banner').exists()).toBe(false);
  });

  it('devrait naviguer vers la page de confidentialité lors du clic sur En savoir plus', async () => {
    const routerPushSpy = vi.spyOn(router, 'push');
    
    const wrapper = mount(CookieConsent, {
      global: {
        plugins: [router]
      }
    });

    // Simuler un clic sur le bouton En savoir plus
    await wrapper.find('.privacy-button').trigger('click');
    
    // Vérifier que la navigation a été déclenchée
    expect(routerPushSpy).toHaveBeenCalledWith('/privacy');
  });
});