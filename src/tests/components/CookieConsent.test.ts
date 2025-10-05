import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createWebHistory } from 'vue-router'
import CookieConsent from '../../components/CookieConsent.vue'

// Mock global pour useI18n
vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'cookies.message': 'Message de consentement',
        'cookies.accept': 'Accepter',
        'cookies.decline': 'Refuser',
        'cookies.learnMore': 'En savoir plus'
      }
      return translations[key] || key
    }
  })
}))

// Mock de localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value },
    clear: () => { store = {} }
  }
})()

Object.defineProperty(window, 'localStorage', { value: localStorageMock })

describe('CookieConsent', () => {
  const router = createRouter({
    history: createWebHistory(),
    routes: [{ path: '/privacy', name: 'Privacy', component: {} }]
  })

  beforeEach(() => {
    localStorageMock.clear()
    vi.clearAllMocks()
  })

  it('affiche le bandeau de consentement si aucun choix n\'a été fait', () => {
    const wrapper = mount(CookieConsent, {
      global: {
        plugins: [router]
      }
    })
    
    expect(wrapper.isVisible()).toBe(true)
    expect(wrapper.text()).toContain('Message de consentement')
  })

  it('masque le bandeau si les cookies ont été acceptés', async () => {
    localStorageMock.setItem('cookiesAccepted', 'true')
    
    const wrapper = mount(CookieConsent, {
      global: {
        plugins: [router]
      }
    })
    
    expect(wrapper.isVisible()).toBe(false)
  })

  it('enregistre le choix de l\'utilisateur lors de l\'acceptation', async () => {
    const wrapper = mount(CookieConsent, {
      global: {
        plugins: [router]
      }
    })
    
    await wrapper.find('.cookie-accept').trigger('click')
    expect(localStorageMock.getItem('cookiesAccepted')).toBe('true')
  })

  it('enregistre le choix de l\'utilisateur lors du refus', async () => {
    const wrapper = mount(CookieConsent, {
      global: {
        plugins: [router]
      }
    })
    
    await wrapper.find('.cookie-decline').trigger('click')
    expect(localStorageMock.getItem('cookiesAccepted')).toBe('false')
  })

  it('navigue vers la page de politique de confidentialité', async () => {
    const mockPush = vi.fn()
    router.push = mockPush
    
    const wrapper = mount(CookieConsent, {
      global: {
        plugins: [router]
      }
    })
    
    await wrapper.find('.cookie-learn-more').trigger('click')
    expect(mockPush).toHaveBeenCalledWith('/privacy')
  })
})