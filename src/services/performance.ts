// Service d'optimisation des performances
export const PerformanceService = {
  // Cache pour les données fréquemment utilisées
  cache: new Map<string, { data: any; timestamp: number }>(),
  
  // Durée de validité du cache en millisecondes (5 minutes par défaut)
  cacheDuration: 5 * 60 * 1000,
  
  // Stocker des données dans le cache
  setCache(key: string, data: any): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  },
  
  // Récupérer des données du cache
  getCache(key: string): any | null {
    const cached = this.cache.get(key);
    
    if (!cached) return null;
    
    // Vérifier si le cache est encore valide
    if (Date.now() - cached.timestamp > this.cacheDuration) {
      this.cache.delete(key);
      return null;
    }
    
    return cached.data;
  },
  
  // Nettoyer le cache
  clearCache(): void {
    this.cache.clear();
  },
  
  // Nettoyer les entrées expirées du cache
  cleanExpiredCache(): void {
    const now = Date.now();
    for (const [key, value] of this.cache.entries()) {
      if (now - value.timestamp > this.cacheDuration) {
        this.cache.delete(key);
      }
    }
  },
  
  // Mesurer le temps d'exécution d'une fonction
  async measurePerformance<T>(fn: () => Promise<T>, label: string): Promise<T> {
    const start = performance.now();
    try {
      const result = await fn();
      const end = performance.now();
      console.log(`Performance [${label}]: ${Math.round(end - start)}ms`);
      return result;
    } catch (error) {
      const end = performance.now();
      console.error(`Performance [${label}] Error: ${Math.round(end - start)}ms`);
      throw error;
    }
  },
  
  // Optimiser le chargement des images
  optimizeImageLoading(imageUrl: string, width: number, height: number): string {
    // Si l'URL est déjà une URL de Firebase Storage, ajouter les paramètres d'optimisation
    if (imageUrl && imageUrl.includes('firebasestorage.googleapis.com')) {
      // Ajouter les paramètres pour redimensionner l'image
      return `${imageUrl}?alt=media&width=${width}&height=${height}`;
    }
    return imageUrl;
  }
};

export default PerformanceService;