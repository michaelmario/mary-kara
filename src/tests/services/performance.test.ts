import { describe, it, expect, vi, beforeEach } from 'vitest'
import { PerformanceService } from '../../services/performance'

describe('PerformanceService', () => {
  beforeEach(() => {
    // Réinitialiser le cache avant chaque test
    PerformanceService.clearCache()
    vi.useFakeTimers()
  })

  it('stocke et récupère des données du cache', () => {
    const testData = { id: 1, name: 'Test' }
    PerformanceService.setCache('testKey', testData)
    
    const cachedData = PerformanceService.getCache('testKey')
    expect(cachedData).toEqual(testData)
  })

  it('retourne null pour une clé inexistante', () => {
    const cachedData = PerformanceService.getCache('nonExistentKey')
    expect(cachedData).toBeNull()
  })

  it('supprime les entrées expirées du cache', () => {
    const testData = { id: 1, name: 'Test' }
    PerformanceService.setCache('testKey', testData)
    
    // Avancer le temps au-delà de la durée de validité du cache
    vi.advanceTimersByTime(PerformanceService.cacheDuration + 1000)
    
    const cachedData = PerformanceService.getCache('testKey')
    expect(cachedData).toBeNull()
  })

  it('nettoie correctement le cache', () => {
    PerformanceService.setCache('key1', 'value1')
    PerformanceService.setCache('key2', 'value2')
    
    PerformanceService.clearCache()
    
    expect(PerformanceService.getCache('key1')).toBeNull()
    expect(PerformanceService.getCache('key2')).toBeNull()
  })
})