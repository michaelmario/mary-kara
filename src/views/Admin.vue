<template>
  <div class="admin-container">
    <h1>Admin Panel</h1>
    
    <div class="admin-tabs">
      <button 
        :class="{ active: activeTab === 'songs' }" 
        @click="activeTab = 'songs'"
      >
        Song Management
      </button>
      <button 
        :class="{ active: activeTab === 'events' }" 
        @click="activeTab = 'events'"
      >
        Event Management
      </button>
      <button 
        :class="{ active: activeTab === 'users' }" 
        @click="activeTab = 'users'"
      >
        User Management
      </button>
    </div>
    
    <div class="tab-content">
      <!-- Songs Management Tab -->
      <div v-if="activeTab === 'songs'" class="songs-management">
        <h2>Song Management</h2>
        <button class="action-button">
          <span class="material-icons">add</span> Add New Song
        </button>
        
        <div class="search-bar">
          <input type="text" placeholder="Search songs..." />
          <button>Search</button>
        </div>
        
        <table class="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Artist</th>
              <th>Album</th>
              <th>Release Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="song in mockSongs" :key="song.id">
              <td>{{ song.title }}</td>
              <td>{{ song.artist }}</td>
              <td>{{ song.album }}</td>
              <td>{{ song.releaseYear }}</td>
              <td class="actions-cell">
                <button class="icon-button" title="Edit">
                  <span class="material-icons">edit</span>
                </button>
                <button class="icon-button" title="Delete">
                  <span class="material-icons">delete</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <!-- Events Management Tab -->
      <div v-if="activeTab === 'events'" class="events-management">
        <h2>Event Management</h2>
        <button class="action-button">
          <span class="material-icons">add</span> Create New Event
        </button>
        
        <table class="data-table">
          <thead>
            <tr>
              <th>Event Name</th>
              <th>Date</th>
              <th>Location</th>
              <th>Participants</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="event in mockEvents" :key="event.id">
              <td>{{ event.name }}</td>
              <td>{{ formatDate(event.date) }}</td>
              <td>{{ event.location }}</td>
              <td>{{ event.currentParticipants }}</td>
              <td class="actions-cell">
                <button class="icon-button" title="Edit">
                  <span class="material-icons">edit</span>
                </button>
                <button class="icon-button" title="Delete">
                  <span class="material-icons">delete</span>
                </button>
                <button class="icon-button" title="View Submissions">
                  <span class="material-icons">playlist_play</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <!-- Users Management Tab -->
      <div v-if="activeTab === 'users'" class="users-management">
        <h2>User Management</h2>
        <div class="user-role-management">
          <div v-if="loading" class="loading-spinner">Loading users...</div>
          <div v-else-if="error" class="error-message">{{ error }}</div>
          
          <table v-else class="data-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Name</th>
                <th>Current Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in users" :key="user.id">
                <td>{{ user.email }}</td>
                <td>{{ user.displayName || 'N/A' }}</td>
                <td>{{ user.role }}</td>
                <td class="actions-cell">
                  <select 
                    v-model="user.newRole" 
                    :disabled="user.id === currentUserId || user.updating"
                    class="role-select"
                  >
                    <option value="STANDARD">Standard User</option>
                    <option value="ADMIN">Admin</option>
                    <option v-if="isSuperAdmin" value="SUPER_ADMIN">Super Admin</option>
                  </select>
                  <button 
                    class="update-role-btn" 
                    :disabled="user.role === user.newRole || user.id === currentUserId || user.updating"
                    @click="updateUserRole(user)"
                  >
                    {{ user.updating ? 'Updating...' : 'Update Role' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useUserStore } from '../stores/user'
import { getAuth } from 'firebase/auth'

const activeTab = ref('songs')
const userStore = useUserStore()
const auth = getAuth()
const currentUserId = computed(() => auth.currentUser?.uid || '')
const isSuperAdmin = computed(() => userStore.isSuperAdmin)

// Watch for tab changes to load users when needed
watch(activeTab, (newTab) => {
  if (newTab === 'users') {
    fetchUsers()
  }
})

// User management
const users = ref<any[]>([])
const loading = ref(false)
const error = ref('')

onMounted(() => {
  if (activeTab.value === 'users') {
    fetchUsers()
  }
})

const fetchUsers = async () => {
  loading.value = true
  error.value = ''
  try {
    const usersCollection = collection(db, 'users')
    const snapshot = await getDocs(usersCollection)
    users.value = snapshot.docs.map(doc => {
      const data = doc.data()
      return {
        id: doc.id,
        email: data.email,
        displayName: data.displayName,
        role: data.role || 'STANDARD',
        newRole: data.role || 'STANDARD',
        updating: false
      }
    })
  } catch (err) {
    console.error('Error fetching users:', err)
    error.value = 'Failed to load users. Please try again.'
  } finally {
    loading.value = false
  }
}

const updateUserRole = async (user: any) => {
  if (!user.id || user.role === user.newRole) return
  
  user.updating = true
  try {
    const userRef = doc(db, 'users', user.id)
    await updateDoc(userRef, {
      role: user.newRole
    })
    user.role = user.newRole
  } catch (err) {
    console.error('Error updating user role:', err)
    error.value = `Failed to update role for ${user.email}`
  } finally {
    user.updating = false
  }
}

// Mock data for initial development
const mockSongs = [
  {
    id: '1',
    title: 'Bohemian Rhapsody',
    artist: 'Queen',
    album: 'A Night at the Opera',
    releaseYear: 1975
  },
  {
    id: '2',
    title: 'Billie Jean',
    artist: 'Michael Jackson',
    album: 'Thriller',
    releaseYear: 1982
  },
  {
    id: '3',
    title: 'Sweet Child O\' Mine',
    artist: 'Guns N\' Roses',
    album: 'Appetite for Destruction',
    releaseYear: 1987
  }
]

const mockEvents = [
  {
    id: '1',
    name: 'Friday Night Karaoke',
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    location: 'Melody Bar, Downtown',
    currentParticipants: 8
  },
  {
    id: '2',
    name: 'Retro Karaoke Night',
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    location: 'Vintage Lounge, Uptown',
    currentParticipants: 12
  }
]

// Users will be loaded from Firestore

const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric'
  }).format(date)
}
</script>

<style scoped>
.admin-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

h1 {
  margin-bottom: 2rem;
  color: #ffffff;
}

h2 {
  margin-bottom: 1.5rem;
  color: #ffffff;
}

.admin-tabs {
  display: flex;
  margin-bottom: 2rem;
  border-bottom: 1px solid #333;
}

.admin-tabs button {
  background-color: transparent;
  border: none;
  padding: 0.75rem 1.5rem;
  color: #a0a0a0;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.admin-tabs button.active {
  color: #6c5ce7;
  border-bottom: 2px solid #6c5ce7;
}

.action-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background-color: #6c5ce7;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 0.75rem 1.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.3s;
  margin-bottom: 1.5rem;
}

.action-button:hover {
  background-color: #5b4bc4;
}

.search-bar {
  display: flex;
  margin-bottom: 1.5rem;
  gap: 0.5rem;
}

.search-bar input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #333;
  border-radius: 4px;
  background-color: #2a2a2a;
  color: #ffffff;
}

.search-bar button {
  background-color: #6c5ce7;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 0 1.5rem;
  cursor: pointer;
  transition: background-color 0.3s;
}

.search-bar button:hover {
  background-color: #5b4bc4;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 1rem;
}

.data-table th, .data-table td {
  padding: 0.75rem;
  text-align: left;
  border-bottom: 1px solid #333;
}

.data-table th {
  color: #e0e0e0;
  font-weight: 500;
  background-color: #1e1e1e;
}

.data-table td {
  color: #a0a0a0;
}

.actions-cell {
  display: flex;
  gap: 0.5rem;
}

.icon-button {
  background-color: transparent;
  border: none;
  color: #a0a0a0;
  cursor: pointer;
  transition: color 0.3s;
}

.icon-button:hover {
  color: #6c5ce7;
}

/* User role management styles */
.user-role-management {
  margin-top: 1rem;
}

.loading-spinner, .error-message {
  padding: 1rem;
  text-align: center;
}

.error-message {
  color: #ff6b6b;
}

.role-select {
  padding: 0.5rem;
  background-color: #2a2a2a;
  color: #ffffff;
  border: 1px solid #333;
  border-radius: 4px;
  margin-right: 0.5rem;
}

.update-role-btn {
  background-color: #6c5ce7;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 0.5rem 1rem;
  cursor: pointer;
  transition: background-color 0.3s;
}

.update-role-btn:hover:not(:disabled) {
  background-color: #5b4bc4;
}

.update-role-btn:disabled {
  background-color: #444;
  cursor: not-allowed;
  opacity: 0.7;
}

@media (max-width: 768px) {
  .admin-tabs {
    flex-direction: column;
    border-bottom: none;
  }
  
  .admin-tabs button {
    text-align: left;
    border-bottom: 1px solid #333;
  }
  
  .admin-tabs button.active {
    border-bottom: 1px solid #6c5ce7;
  }
  
  .data-table {
    display: block;
    overflow-x: auto;
  }
}
</style>