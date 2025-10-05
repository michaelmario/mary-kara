<template>
  <div class="login-container" :class="`theme-${currentTheme}`">
    <div class="login-card">
      <div class="theme-toggle-container">
        <ThemeToggle />
      </div>
      
      <div class="logo">
        <h1><span class="accent-text">Mary</span>-Kara</h1>
      </div>
      
      <div class="tabs">
        <button 
          :class="{ active: activeTab === 'login' }" 
          @click="activeTab = 'login'"
        >
          Login
        </button>
        <button 
          :class="{ active: activeTab === 'register' }" 
          @click="activeTab = 'register'"
        >
          Register
        </button>
      </div>
      
      <form @submit.prevent="activeTab === 'login' ? login() : register()">
        <div class="form-group">
          <label for="email">Email</label>
          <div class="input-container">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
            <input 
              type="email" 
              id="email" 
              v-model="email" 
              placeholder="Enter your email"
              autocomplete="email"
              required
            />
          </div>
        </div>
        
        <div class="form-group">
          <label for="password">Password</label>
          <div class="input-container">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            <input 
              type="password" 
              id="password" 
              v-model="password" 
              placeholder="Enter your password"
              autocomplete="current-password"
              required
            />
          </div>
        </div>
        
        <div v-if="activeTab === 'register'" class="form-group">
          <label for="confirmPassword">Confirm Password</label>
          <div class="input-container">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            <input 
              type="password" 
              id="confirmPassword" 
              v-model="confirmPassword" 
              placeholder="Confirm your password"
              autocomplete="new-password"
              required
            />
          </div>
        </div>
        
        <div v-if="errorMessage" class="error-message">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          {{ errorMessage }}
        </div>
        
        <button type="submit" class="btn-primary submit-button">
          {{ activeTab === 'login' ? 'Login' : 'Register' }}
        </button>
      </form>
      
      <div class="social-login">
        <div class="divider">
          <span>Or continue with</span>
        </div>
        <button @click="loginWithGoogle" class="google-button">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z"/></svg>
          Google
        </button>
      </div>
      
      <button @click="loginAsGuest" class="guest-button">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
        Continue as Guest
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useThemeStore } from '../stores/theme'
import { useUserStore } from '../stores/user'
import ThemeToggle from '../components/ThemeToggle.vue'

const router = useRouter()
const themeStore = useThemeStore()
const userStore = useUserStore()
const currentTheme = computed(() => themeStore.currentTheme)
const activeTab = ref('login')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const errorMessage = ref('')

const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

const sanitizeInput = (input: string): string => {
  // Enlever les caractères HTML dangereux
  return input.replace(/[&<>"']/g, (match) => {
    const replacements: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }
    return replacements[match]
  })
}

const login = async () => {
  try {
    errorMessage.value = ''
    
    // Validation de l'email
    if (!validateEmail(email.value)) {
      errorMessage.value = 'Please enter a valid email address'
      return
    }
    
    // Assainissement des entrées
    const sanitizedEmail = sanitizeInput(email.value)
    
    await userStore.login(sanitizedEmail, password.value)
    router.push('/')
  } catch (error: any) {
    errorMessage.value = error.message
  }
}

const register = async () => {
  try {
    errorMessage.value = ''
    
    // Validation de l'email
    if (!validateEmail(email.value)) {
      errorMessage.value = 'Please enter a valid email address'
      return
    }
    
    // Validation du mot de passe (minimum 8 caractères, au moins 1 lettre et 1 chiffre)
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/
    if (!passwordRegex.test(password.value)) {
      errorMessage.value = 'Password must be at least 8 characters long and contain at least one letter and one number'
      return
    }
    
    if (password.value !== confirmPassword.value) {
      errorMessage.value = 'Passwords do not match'
      return
    }
    
    // Assainissement des entrées
    const sanitizedEmail = sanitizeInput(email.value)
    
    await userStore.register(sanitizedEmail, password.value)
    router.push('/')
  } catch (error: any) {
    errorMessage.value = error.message
  }
}

const loginWithGoogle = async () => {
  try {
    errorMessage.value = ''
    await userStore.loginWithGoogle()
    router.push('/')
  } catch (error: any) {
    errorMessage.value = error.message
  }
}

const loginAsGuest = async () => {
  try {
    errorMessage.value = ''
    await userStore.loginAsGuest()
    router.push('/')
  } catch (error: any) {
    errorMessage.value = error.message
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: var(--surface);
  transition: background-color 0.3s ease, color 0.3s ease;
}

.login-card {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 2.5rem;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  border: 1px solid var(--border);
  position: relative;
}

.theme-toggle-container {
  position: absolute;
  top: 1rem;
  right: 1rem;
}

.logo {
  text-align: center;
  margin-bottom: 2rem;
}

h1 {
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--text);
}

.accent-text {
  background: var(--accent-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.tabs {
  display: flex;
  margin-bottom: 2rem;
  border-bottom: 1px solid var(--border);
}

.tabs button {
  flex: 1;
  background: none;
  border: none;
  padding: 0.75rem;
  color: var(--text-secondary);
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tabs button.active {
  color: var(--accent);
  border-bottom: 2px solid var(--accent);
  font-weight: 600;
}

.form-group {
  margin-bottom: 1.5rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  color: var(--text);
  font-weight: 500;
  font-size: 0.9rem;
}

.input-container {
  position: relative;
  display: flex;
  align-items: center;
}

.input-container svg {
  position: absolute;
  left: 1rem;
  color: var(--text-secondary);
}

input {
  width: 100%;
  padding: 0.75rem 0.75rem 0.75rem 2.5rem;
  background-color: var(--input-bg);
  border: 1px solid var(--border);
  border-radius: var(--border-radius);
  color: var(--text);
  font-size: 1rem;
  transition: all 0.3s ease;
}

input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-soft);
}

input::placeholder {
  color: var(--text-tertiary);
}

.error-message {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--error);
  margin-bottom: 1.5rem;
  font-size: 0.9rem;
  padding: 0.75rem;
  background-color: var(--error-bg);
  border-radius: var(--border-radius);
}

.submit-button {
  width: 100%;
  padding: 0.85rem;
  font-size: 1rem;
  font-weight: 600;
  margin-top: 0.5rem;
}

.social-login {
  margin-top: 2rem;
  text-align: center;
}

.divider {
  position: relative;
  margin: 1.5rem 0;
}

.divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  background-color: var(--border);
}

.divider span {
  position: relative;
  background-color: var(--card-bg);
  padding: 0 1rem;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.google-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.85rem;
  background-color: var(--input-bg);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: var(--border-radius);
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.google-button:hover {
  background-color: var(--hover-bg);
  border-color: var(--accent-soft);
}

.google-button svg {
  color: #4285F4;
}

.guest-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.85rem;
  background-color: transparent;
  color: var(--text-secondary);
  border: 1px dashed var(--border);
  border-radius: var(--border-radius);
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 1rem;
}

.guest-button:hover {
  background-color: var(--hover-bg);
  color: var(--accent);
  border-color: var(--accent-soft);
}

/* Responsive styles */
@media (max-width: 480px) {
  .login-card {
    padding: 1.5rem;
    max-width: 90%;
  }
  
  h1 {
    font-size: 1.5rem;
  }
}
</style>