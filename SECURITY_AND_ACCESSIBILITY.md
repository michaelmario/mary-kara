# Sécurité et Accessibilité

Ce document décrit les mesures de sécurité et d'accessibilité implémentées dans l'application.

## Attributs Autocomplete

Les attributs autocomplete ont été ajoutés aux champs de formulaire pour améliorer l'accessibilité et la sécurité :

| Champ | Attribut | Fichier |
|-------|----------|---------|
| Email | `autocomplete="email"` | Login.vue |
| Mot de passe (connexion) | `autocomplete="current-password"` | Login.vue |
| Mot de passe (inscription) | `autocomplete="new-password"` | Login.vue |
| Confirmation de mot de passe | `autocomplete="new-password"` | Login.vue |
| Mot de passe (salle) | `autocomplete="new-password"` | Rooms.vue |
| Nom d'affichage | `autocomplete="name"` | Profile.vue |

## Mesures de Sécurité

### Validation des Entrées

Des fonctions de validation ont été implémentées pour garantir que les entrées utilisateur sont conformes aux exigences de sécurité :

1. **Validation des emails** : Utilisation d'une expression régulière pour vérifier le format des adresses email.
   ```javascript
   function validateEmail(email) {
     const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
     return re.test(email);
   }
   ```

2. **Validation des mots de passe** : Vérification que les mots de passe respectent les critères de sécurité minimaux.
   ```javascript
   function validatePassword(password) {
     // Au moins 8 caractères, une lettre et un chiffre
     const re = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
     return re.test(password);
   }
   ```

3. **Vérification de correspondance des mots de passe** : Lors de l'inscription, vérification que le mot de passe et sa confirmation correspondent.

### Assainissement des Entrées

Une fonction d'assainissement a été implémentée pour prévenir les attaques XSS (Cross-Site Scripting) :

```javascript
function sanitizeInput(input) {
  if (!input) return '';
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
```

Cette fonction est appliquée à toutes les entrées utilisateur avant leur traitement ou stockage.

## Bonnes Pratiques

1. **Ne jamais stocker les mots de passe en clair** : L'application utilise Firebase Authentication qui gère le hachage sécurisé des mots de passe.

2. **Validation côté client et serveur** : Bien que la validation côté client améliore l'expérience utilisateur, il est important de maintenir également une validation côté serveur.

3. **Limiter les tentatives de connexion** : Firebase Authentication gère automatiquement la limitation des tentatives de connexion pour prévenir les attaques par force brute.

4. **Utiliser HTTPS** : L'application est configurée pour utiliser HTTPS pour toutes les communications.

## Références

- [OWASP Top Ten](https://owasp.org/www-project-top-ten/)
- [MDN Web Docs - L'attribut autocomplete](https://developer.mozilla.org/fr/docs/Web/HTML/Attributes/autocomplete)
- [Guide de sécurité Firebase](https://firebase.google.com/docs/rules/basics)