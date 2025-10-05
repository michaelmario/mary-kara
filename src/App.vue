<script setup lang="ts">
import { ref, onMounted, computed, defineAsyncComponent } from 'vue'
import { useRouter } from 'vue-router'
import { getAuth, onAuthStateChanged, signOut } from 'firebase/auth'
import { useThemeStore } from './stores/theme'
import { useUserStore } from './stores/user'
import { t } from './utils/i18n'

// Lazy load components
const ThemeToggle = defineAsyncComponent(() => import('./components/ThemeToggle.vue'))
const WelcomeTour = defineAsyncComponent(() => import('./components/WelcomeTour.vue'))
const LanguageSelector = defineAsyncComponent(() => import('./components/LanguageSelector.vue'))
const CookieConsent = defineAsyncComponent(() => import('./components/CookieConsent.vue'))

const router = useRouter()
const auth = getAuth()
const user = ref<any>(null)
const isMenuOpen = ref(false)
const themeStore = useThemeStore()
const userStore = useUserStore()
const currentTheme = computed(() => themeStore.currentTheme)
const isAdmin = computed(() => userStore.isAdmin)
// Removed unused isSuperAdmin variable
const canCreatePlaylists = computed(() => userStore.canCreatePlaylists)

onMounted(() => {
  onAuthStateChanged(auth, (currentUser) => {
    user.value = currentUser
  })
})

const logout = async () => {
  try {
    await signOut(auth)
    router.push('/login')
  } catch (error) {
    console.error('Error signing out:', error)
  }
}

const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value
}
</script>

<template>
  <div class="app-container" :class="`theme-${currentTheme}`">
    <CookieConsent />
    <header v-if="user" class="app-header">
      <div class="header-content">
        <div class="logo-container">
          <h1>Mary-Kara</h1>
        </div>
        
        <div class="header-actions">
          <LanguageSelector />
          <ThemeToggle />
          
          <button v-if="user" class="menu-toggle" @click="toggleMenu">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>
        
        <nav :class="{ 'active': isMenuOpen }">
          <router-link to="/" @click="isMenuOpen = false" class="nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
            {{ t('home') }}
          </router-link>
          <router-link to="/library" @click="isMenuOpen = false" class="nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>
            {{ t('songLibrary') }}
          </router-link>
          <router-link v-if="canCreatePlaylists" to="/playlists" @click="isMenuOpen = false" class="nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
            {{ t('playlists') }}
          </router-link>
          <router-link to="/events" @click="isMenuOpen = false" class="nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            {{ t('events') }}
          </router-link>
          <router-link to="/rooms" @click="isMenuOpen = false" class="nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            {{ t('rooms') }}
          </router-link>
          <router-link to="/visualizer" @click="isMenuOpen = false" class="nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"></path></svg>
            {{ t('visualizer') }}
          </router-link>
          <router-link to="/profile" @click="isMenuOpen = false" class="nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            {{ t('profile') }}
          </router-link>
          <router-link v-if="isAdmin" to="/admin" @click="isMenuOpen = false" class="nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5z"></path><circle cx="12" cy="12" r="3"></circle></svg>
            {{ t('adminPanel') }}
          </router-link>
          <button @click="logout" class="logout-button nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
            {{ t('logout') }}
          </button>
        </nav>
      </div>
    </header>
    
    <main class="main-content">
      <router-view />
    </main>
    
    <footer class="app-footer">
      <p>&copy; {{ new Date().getFullYear() }} Karaoke Eternal. All rights reserved.</p>
    </footer>
    
    <WelcomeTour />
  </div>
</template>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: var(--surface);
  color: var(--text);
  transition: background-color 0.3s ease, color 0.3s ease;
}

.app-header {
  background-color: var(--nav-bg);
  color: var(--nav-text);
  padding: 1rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Roboto', sans-serif;
  background-color: var(--background-color);
  color: var(--text-primary);
  line-height: 1.6;
}

.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.app-header {
  background-color: var(--surface-color);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo-container h1 {
  color: var(--primary-color);
  font-size: 1.5rem;
  font-weight: 700;
}

nav {
  display: flex;
  gap: 1.5rem;
  align-items: center;
}

nav a {
  color: var(--text-tertiary);
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s;
}

nav a:hover, nav a.router-link-active {
  color: var(--primary-color);
}

.logout-button {
  background-color: transparent;
  color: var(--text-tertiary);
  border: none;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.3s;
}

.logout-button:hover {
  color: var(--primary-color);
}

main {
  flex: 1;
}

.app-footer {
  background-color: var(--surface-color);
  padding: 1rem;
  text-align: center;
  color: var(--text-tertiary);
  font-size: 0.875rem;
}

.menu-toggle {
  display: none;
  background: none;
  border: none;
  color: var(--text-primary);
  cursor: pointer;
}

/* Responsive styles */
@media (max-width: 768px) {
  .menu-toggle {
    display: block;
    padding: 8px;
    border-radius: 4px;
    transition: background-color 0.2s;
  }
  
  .menu-toggle:hover {
    background-color: rgba(0, 0, 0, 0.05);
  }
  
  nav {
    position: fixed;
    top: 60px;
    left: 0;
    right: 0;
    background-color: white;
    flex-direction: column;
    padding: 1rem;
    gap: 1rem;
    transform: translateY(-150%);
    opacity: 0;
    visibility: hidden;
    transition: transform 0.4s cubic-bezier(0.19, 1, 0.22, 1), 
                opacity 0.3s ease-in-out,
                visibility 0.3s ease-in-out;
    z-index: 99;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    border-radius: 0 0 8px 8px;
  }
  
  nav.active {
    transform: translateY(0);
    opacity: 1;
    visibility: visible;
  }
  
  nav a, .logout-button {
    width: 100%;
    padding: 0.75rem;
    text-align: left;
    color: black;
    border-radius: 8px;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: background-color 0.2s, transform 0.2s;
  }
  
  nav a:hover, nav a.router-link-active, .logout-button:hover {
    background-color: #f5f5f5;
    color: #000;
    transform: translateX(4px);
  }
  
  nav a svg, .logout-button svg {
    margin-right: 8px;
    stroke: black;
  }
}
</style>
