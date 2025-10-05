/**
 * Service d'accessibilité pour améliorer l'expérience utilisateur
 * Fournit des fonctionnalités pour la navigation au clavier et l'accessibilité
 */

class AccessibilityService {
  /**
   * Ajoute la navigation au clavier à un élément
   * @param element - L'élément DOM à rendre navigable au clavier
   * @param callback - La fonction à exécuter lors de l'activation
   */
  addKeyboardNavigation(element: HTMLElement, callback: () => void): void {
    if (!element) return;
    
    // S'assurer que l'élément est focusable
    if (!element.getAttribute('tabindex')) {
      element.setAttribute('tabindex', '0');
    }
    
    // Ajouter les gestionnaires d'événements pour le clavier
    element.addEventListener('keydown', (event: KeyboardEvent) => {
      // Activer sur Espace ou Entrée
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        callback();
      }
    });
  }

  /**
   * Configure la navigation par tabulation pour un groupe d'éléments
   * @param elements - Liste des éléments à inclure dans la navigation
   */
  setupTabNavigation(elements: HTMLElement[]): void {
    elements.forEach((element, index) => {
      // S'assurer que tous les éléments sont focusables
      if (!element.getAttribute('tabindex')) {
        element.setAttribute('tabindex', '0');
      }
      
      // Ajouter la navigation avec les flèches
      element.addEventListener('keydown', (event: KeyboardEvent) => {
        let nextIndex: number | null = null;
        
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          nextIndex = (index + 1) % elements.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          nextIndex = (index - 1 + elements.length) % elements.length;
        }
        
        if (nextIndex !== null) {
          event.preventDefault();
          elements[nextIndex].focus();
        }
      });
    });
  }

  /**
   * Ajoute un gestionnaire d'événements pour la touche Échap
   * @param callback - La fonction à exécuter lorsque la touche Échap est pressée
   */
  addEscapeHandler(callback: () => void): () => void {
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        callback();
      }
    };
    
    document.addEventListener('keydown', handler);
    
    // Retourner une fonction pour supprimer l'écouteur
    return () => {
      document.removeEventListener('keydown', handler);
    };
  }

  /**
   * Crée un piège à focus pour les modales et autres éléments qui nécessitent
   * que le focus reste à l'intérieur
   * @param containerElement - L'élément conteneur pour le piège à focus
   * @returns Une fonction pour désactiver le piège à focus
   */
  createFocusTrap(containerElement: HTMLElement): () => void {
    if (!containerElement) return () => {};
    
    // Trouver tous les éléments focusables dans le conteneur
    const focusableElements = containerElement.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    if (focusableElements.length === 0) return () => {};
    
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
    
    // Focus sur le premier élément
    firstElement.focus();
    
    const handleTabKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      
      // Si Shift+Tab est pressé et que le focus est sur le premier élément,
      // déplacer le focus vers le dernier élément
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } 
      // Si Tab est pressé et que le focus est sur le dernier élément,
      // déplacer le focus vers le premier élément
      else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };
    
    containerElement.addEventListener('keydown', handleTabKey);
    
    // Retourner une fonction pour désactiver le piège à focus
    return () => {
      containerElement.removeEventListener('keydown', handleTabKey);
    };
  }
}

export const accessibilityService = new AccessibilityService();
export default accessibilityService;