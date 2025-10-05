import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './firebase/config'
import './style.css'
import './assets/main.css'
import './assets/accessibility.css'
import { t, getCurrentLanguage, setLanguage } from './utils/i18n'
import accessibilityService from './services/accessibility'

const app = createApp(App)
const pinia = createPinia()

// Ajouter les fonctions de traduction globalement
app.config.globalProperties.$t = t
app.config.globalProperties.$lang = getCurrentLanguage
app.config.globalProperties.$setLang = setLanguage
// Rendre le service d'accessibilité disponible globalement
app.config.globalProperties.$accessibility = accessibilityService

app.use(pinia)
app.use(router)
app.mount('#app')
