<template>
  <div class="profile-container">
    <h1>User Profile</h1>
    
    <div class="profile-card">
      <div class="avatar-section">
        <div class="avatar" :style="{ backgroundColor: avatarColor }">
          <span v-if="!displayName">{{ defaultInitial }}</span>
          <span v-else>{{ displayName.charAt(0).toUpperCase() }}</span>
        </div>
        <div class="avatar-color-picker">
          <div 
            v-for="color in avatarColors" 
            :key="color" 
            class="color-option" 
            :style="{ backgroundColor: color }"
            :class="{ active: avatarColor === color }"
            @click="avatarColor = color"
          ></div>
        </div>
      </div>
      
      <div class="profile-form">
        <div class="form-group">
          <label for="displayName">Display Name</label>
          <input 
            type="text" 
            id="displayName" 
            v-model="displayName" 
            placeholder="Enter your display name"
            autocomplete="name"
          >
        </div>
        
        <div class="form-group">
          <label>Theme Preference</label>
          <div class="theme-options">
            <button 
              class="theme-btn" 
              :class="{ active: themePreference === 'dark' }"
              @click="themePreference = 'dark'"
            >
              Dark
            </button>
            <button 
              class="theme-btn" 
              :class="{ active: themePreference === 'light' }"
              @click="themePreference = 'light'"
            >
              Light
            </button>
          </div>
        </div>
        
        <div class="form-group">
          <label for="defaultVolume">Default Volume</label>
          <input 
            type="range" 
            id="defaultVolume" 
            v-model="defaultVolume" 
            min="0" 
            max="100" 
            step="1"
          >
          <span class="volume-value">{{ defaultVolume }}%</span>
        </div>
        
        <button class="save-btn" @click="saveProfile">Save Profile</button>
      </div>
    
    <div class="guest-info" v-if="isGuest">
      <p>
        <span class="material-icons">info</span>
        Your profile settings will be saved locally and will persist until you clear your browser data.
      </p>
    </div>
    </div>
    
    <div class="gdpr-section">
      <h2>Vos données personnelles</h2>
      <div class="gdpr-actions">
        <button class="gdpr-btn" @click="exportUserData">
          <span class="material-icons">download</span>
          Exporter mes données
        </button>
        <button class="gdpr-btn delete-btn" @click="confirmDeleteAccount">
          <span class="material-icons">delete</span>
          Supprimer mon compte
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useUserStore } from '../stores/user';
import { useThemeStore } from '../stores/theme';
import { useRouter } from 'vue-router';

const userStore = useUserStore();
const themeStore = useThemeStore();
const router = useRouter();

// Profile data
const displayName = ref('');
const avatarColor = ref('#6c5ce7');
const themePreference = ref('dark');
const defaultVolume = ref(80);

// Avatar color options
const avatarColors = [
  '#6c5ce7', // Purple
  '#00cec9', // Teal
  '#e84393', // Pink
  '#fdcb6e', // Yellow
  '#e17055', // Orange
  '#00b894', // Green
  '#74b9ff', // Light Blue
  '#ff7675', // Red
];

// RGPD functions
const exportUserData = async () => {
  try {
    // Récupérer les données utilisateur
    const userData = {
      profile: {
        displayName: displayName.value,
        avatarColor: avatarColor.value,
        themePreference: themePreference.value,
        defaultVolume: defaultVolume.value
      },
      playlists: await userStore.getUserPlaylists(),
      favorites: await userStore.getUserFavorites(),
      history: await userStore.getUserHistory()
    };
    
    // Convertir en JSON et créer un blob
    const dataStr = JSON.stringify(userData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    // Créer un lien de téléchargement
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `user_data_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    
    // Nettoyer
    URL.revokeObjectURL(url);
    document.body.removeChild(link);
  } catch (error) {
    console.error('Error exporting user data:', error);
    alert('Une erreur est survenue lors de l\'exportation de vos données.');
  }
};

const confirmDeleteAccount = () => {
  if (confirm('Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.')) {
    deleteAccount();
  }
};

const deleteAccount = async () => {
  try {
    await userStore.deleteUserAccount();
    router.push('/login');
  } catch (error) {
    console.error('Error deleting account:', error);
    alert('Une erreur est survenue lors de la suppression de votre compte.');
  }
};

// Computed properties
const isGuest = computed(() => {
  return userStore.user?.isAnonymous || false;
});

const defaultInitial = computed(() => {
  return isGuest.value ? 'G' : 'U';
});

// Load profile data
onMounted(async () => {
  if (!userStore.user) {
    router.push('/login');
    return;
  }
  
  // Load profile data from Firestore or localStorage
  if (isGuest.value) {
    // Load from localStorage for guest users
    const savedProfile = localStorage.getItem('guestProfile');
    if (savedProfile) {
      const profile = JSON.parse(savedProfile);
      displayName.value = profile.displayName || '';
      avatarColor.value = profile.avatarColor || '#6c5ce7';
      themePreference.value = profile.themePreference || 'dark';
      defaultVolume.value = profile.defaultVolume || 80;
      
      // Apply theme
      themeStore.setTheme(themePreference.value);
    }
  } else {
    // Load from Firestore for registered users
    try {
      const userData = await userStore.getUserProfile();
      if (userData) {
        displayName.value = userData.displayName || '';
        avatarColor.value = userData.avatarColor || '#6c5ce7';
        themePreference.value = userData.preferences?.theme || 'dark';
        defaultVolume.value = userData.preferences?.defaultVolume || 80;
        
        // Apply theme
        themeStore.setTheme(themePreference.value);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  }
});

// Save profile data
const saveProfile = async () => {
  const profileData = {
    displayName: displayName.value,
    avatarColor: avatarColor.value,
    preferences: {
      theme: themePreference.value,
      defaultVolume: defaultVolume.value
    }
  };
  
  // Apply theme
  themeStore.setTheme(themePreference.value);
  
  if (isGuest.value) {
    // Save to localStorage for guest users
    localStorage.setItem('guestProfile', JSON.stringify({
      displayName: displayName.value,
      avatarColor: avatarColor.value,
      themePreference: themePreference.value,
      defaultVolume: defaultVolume.value
    }));
    
    // Update display name in user store
    userStore.updateGuestDisplayName(displayName.value);
    
    alert('Profile saved successfully!');
  } else {
    // Save to Firestore for registered users
    try {
      await userStore.updateUserProfile(profileData);
      alert('Profile saved successfully!');
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Failed to save profile. Please try again.');
    }
  }
};
</script>

<style scoped>
.profile-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

h1 {
  margin-bottom: 2rem;
  color: var(--text);
  text-align: center;
}

.profile-card {
  background-color: var(--surface);
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

@media (min-width: 768px) {
  .profile-card {
    flex-direction: row;
  }
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
}

.avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  font-weight: bold;
  color: white;
  transition: background-color 0.3s ease;
}

.avatar-color-picker {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: center;
  max-width: 200px;
}

.color-option {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  cursor: pointer;
  transition: transform 0.2s ease;
  border: 2px solid transparent;
}

.color-option:hover {
  transform: scale(1.1);
}

.color-option.active {
  border-color: var(--text);
}

.profile-form {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

label {
  font-weight: 500;
  color: var(--text);
}

input[type="text"] {
  padding: 0.75rem;
  border-radius: 6px;
  border: 1px solid var(--border);
  background-color: var(--input-bg);
  color: var(--text);
  font-size: 1rem;
}

input[type="range"] {
  width: 100%;
  accent-color: var(--primary);
}

.volume-value {
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.gdpr-section {
  margin-top: 2rem;
  padding: 1.5rem;
  background-color: var(--color-background-soft);
  border-radius: 8px;
}

.gdpr-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
}

.gdpr-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-radius: 4px;
  background-color: var(--color-background);
  border: 1px solid var(--color-border);
  cursor: pointer;
  transition: all 0.2s;
}

.gdpr-btn:hover {
  background-color: var(--color-background-mute);
}

.gdpr-btn.delete-btn {
  color: #e74c3c;
  border-color: #e74c3c;
}

.gdpr-btn.delete-btn:hover {
  background-color: rgba(231, 76, 60, 0.1);
}

@media (max-width: 768px) {
  .gdpr-actions {
    flex-direction: column;
  }
}

.theme-options {
  display: flex;
  gap: 1rem;
}

.theme-btn {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  border: 1px solid var(--border);
  background-color: var(--surface);
  color: var(--text);
  cursor: pointer;
  transition: all 0.2s ease;
}

.theme-btn.active {
  background-color: var(--primary);
  color: white;
  border-color: var(--primary);
}

.save-btn {
  margin-top: 1rem;
  padding: 0.75rem 1.5rem;
  background-color: var(--primary);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.save-btn:hover {
  background-color: var(--primary-dark);
}

.guest-info {
  margin-top: 2rem;
  padding: 1rem;
  background-color: rgba(108, 92, 231, 0.1);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.guest-info p {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-secondary);
  font-size: 0.9rem;
  margin: 0;
}

.material-icons {
  font-size: 1.2rem;
  color: var(--primary);
}
</style>