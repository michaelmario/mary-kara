import { VitePWA } from 'vite-plugin-pwa';

// Configuration PWA pour l'application
export const pwaConfig = {
  registerType: 'autoUpdate',
  includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
  manifest: {
    name: 'Maken Music App',
    short_name: 'Maken',
    description: 'Application de partage et d\'écoute de musique',
    theme_color: '#ffffff',
    background_color: '#ffffff',
    display: 'standalone',
    icons: [
      {
        src: 'pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png'
      },
      {
        src: 'pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png'
      },
      {
        src: 'pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any maskable'
      }
    ],
    // Stratégie de cache pour les ressources
    workbox: {
      // Cache les ressources statiques
      globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
      // Stratégie de cache pour les API
      runtimeCaching: [
        {
          urlPattern: /^https:\/\/firestore\.googleapis\.com\/.*/, 
          handler: 'NetworkFirst',
          options: {
            cacheName: 'api-cache',
            expiration: {
              maxEntries: 100,
              maxAgeSeconds: 60 * 60 * 24 // 24 heures
            }
          }
        },
        {
          urlPattern: /^https:\/\/firebasestorage\.googleapis\.com\/.*/, 
          handler: 'CacheFirst',
          options: {
            cacheName: 'storage-cache',
            expiration: {
              maxEntries: 50,
              maxAgeSeconds: 60 * 60 * 24 * 7 // 7 jours
            }
          }
        }
      ]
    }
  }
};

// Fonction pour configurer le plugin PWA
export const configurePWA = () => {
  return VitePWA(pwaConfig);
};

export default configurePWA;