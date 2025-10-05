import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import LoadingSpinner from '../../components/LoadingSpinner.vue'

describe('LoadingSpinner', () => {
  it('affiche le message par défaut si aucun message n\'est fourni', () => {
    const wrapper = mount(LoadingSpinner)
    expect(wrapper.text()).toContain('Chargement...')
  })

  it('affiche le message personnalisé lorsqu\'il est fourni', () => {
    const customMessage = 'Chargement en cours...'
    const wrapper = mount(LoadingSpinner, {
      props: {
        message: customMessage
      }
    })
    expect(wrapper.text()).toContain(customMessage)
  })

  it('contient l\'élément spinner', () => {
    const wrapper = mount(LoadingSpinner)
    expect(wrapper.find('.spinner').exists()).toBe(true)
  })
})