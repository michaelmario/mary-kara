<template>
  <div class="playlists-container">
    <section class="hero-section">
      <h1 class="section-title">{{ $t('myPlaylists') }}</h1>
      <p class="subtitle">{{ $t('createAndManage') }}</p>
    </section>
    
    <div class="playlist-actions">
      <button class="btn-primary create-button" @click="showCreateModal = true">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        {{ $t('createNewPlaylist') }}
      </button>
    </div>
    
    <div class="playlists-grid">
      <div class="playlist-card create-card" @click="showCreateModal = true">
        <div class="create-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </div>
        <p>{{ $t('createNewPlaylist') }}</p>
      </div>
      
      <div v-for="playlist in playlists" :key="playlist.id" class="playlist-card">
        <div class="playlist-cover">
          <img :src="playlist.coverImage || 'https://via.placeholder.com/150'" alt="Playlist Cover" />
          <div class="playlist-overlay">
            <button class="play-button" @click="playPlaylist(playlist)">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
            </button>
          </div>
        </div>
        <div class="playlist-info">
          <h3>{{ playlist.name }}</h3>
          <p class="song-count">{{ playlist.songCount }} {{ $t('songs') }}</p>
          <p class="duration">{{ formatDuration(playlist.totalDuration) }}</p>
        </div>
        <div class="playlist-actions">
          <button @click="editPlaylist(playlist)" title="Edit Playlist" class="action-button">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button @click="deletePlaylist(playlist.id)" title="Delete Playlist" class="action-button">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
          <SocialShare 
            itemType="playlist" 
            :itemId="playlist.id" 
            :itemName="playlist.name" 
          />
        </div>
      </div>
    </div>
    
    <!-- Create Playlist Modal -->
    <div v-if="showCreateModal" class="modal-overlay">
      <div class="modal-content">
        <h2>Create New Playlist</h2>
        <form @submit.prevent="createPlaylist">
          <div class="form-group">
            <label for="playlistName">Playlist Name</label>
            <input 
              type="text" 
              id="playlistName" 
              v-model="newPlaylist.name" 
              required
            />
          </div>
          
          <div class="form-group">
            <label for="playlistDescription">Description (optional)</label>
            <textarea 
              id="playlistDescription" 
              v-model="newPlaylist.description"
              rows="3"
            ></textarea>
          </div>
          
          <div class="form-group">
            <label>Sorting Preference</label>
            <select v-model="newPlaylist.sortBy">
              <option value="manual">Manual Order</option>
              <option value="title">By Title</option>
              <option value="artist">By Artist</option>
              <option value="releaseDate">By Release Date (Chronological)</option>
            </select>
          </div>
          
          <div class="modal-actions">
            <button type="button" class="cancel-button" @click="showCreateModal = false">
              Cancel
            </button>
            <button type="submit" class="submit-button">
              Create Playlist
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
// Firebase imports will be used when implementing actual functionality
// Theme is applied globally
import { getAuth } from 'firebase/auth'
import SocialShare from '../components/SocialShare.vue'

interface Playlist {
  id: string;
  name: string;
  description?: string;
  coverImage?: string;
  songCount: number;
  totalDuration: number;
  sortBy: string;
  userId: string;
  createdAt: Date;
}

const playlists = ref<Playlist[]>([])
const showCreateModal = ref(false)
const newPlaylist = ref({
  name: '',
  description: '',
  sortBy: 'manual'
})

// Mock data for initial development
const mockPlaylists: Playlist[] = [
  {
    id: '1',
    name: 'Party Hits',
    description: 'Best songs for a party night',
    coverImage: 'https://via.placeholder.com/150',
    songCount: 15,
    totalDuration: 3600, // in seconds
    sortBy: 'manual',
    userId: 'user123',
    createdAt: new Date()
  },
  {
    id: '2',
    name: 'Classics',
    description: 'Timeless classics from the 70s and 80s',
    coverImage: 'https://via.placeholder.com/150',
    songCount: 20,
    totalDuration: 4800, // in seconds
    sortBy: 'releaseDate',
    userId: 'user123',
    createdAt: new Date()
  },
  {
    id: '3',
    name: 'Chill Vibes',
    description: 'Relaxing songs for a calm evening',
    coverImage: 'https://via.placeholder.com/150',
    songCount: 12,
    totalDuration: 2880, // in seconds
    sortBy: 'manual',
    userId: 'user123',
    createdAt: new Date()
  }
]

onMounted(async () => {
  try {
    // In a real app, we would fetch from Firestore
    // For now, use mock data
    playlists.value = mockPlaylists
  } catch (error) {
    console.error('Error fetching playlists:', error)
  }
})

const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  
  if (hours > 0) {
    return `${hours} hr ${minutes} min`
  } else {
    return `${minutes} min`
  }
}

const createPlaylist = async () => {
  try {
    const auth = getAuth()
    const user = auth.currentUser
    
    if (!user) {
      console.error('User not authenticated')
      return
    }
    
    const newPlaylistData: Omit<Playlist, 'id'> = {
      name: newPlaylist.value.name,
      description: newPlaylist.value.description,
      songCount: 0,
      totalDuration: 0,
      sortBy: newPlaylist.value.sortBy,
      userId: user.uid,
      createdAt: new Date()
    }
    
    // In a real app, we would add to Firestore
    // For now, just add to the local array
    const mockId = `playlist-${Date.now()}`
    playlists.value.push({
      id: mockId,
      ...newPlaylistData
    })
    
    // Reset form and close modal
    newPlaylist.value = {
      name: '',
      description: '',
      sortBy: 'manual'
    }
    showCreateModal.value = false
  } catch (error) {
    console.error('Error creating playlist:', error)
  }
}

const playPlaylist = (playlist: Playlist) => {
  console.log('Playing playlist:', playlist.name)
  // In a real app, this would trigger the media player with the playlist
}

const editPlaylist = (playlist: Playlist) => {
  console.log('Editing playlist:', playlist.name)
  // In a real app, this would open an edit modal
}

const deletePlaylist = async (playlistId: string) => {
  try {
    // In a real app, we would delete from Firestore
    // For now, just remove from the local array
    playlists.value = playlists.value.filter(p => p.id !== playlistId)
  } catch (error) {
    console.error('Error deleting playlist:', error)
  }
}

// Theme is applied globally via App.vue
</script>

<style scoped>
.playlists-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.hero-section {
  margin-bottom: 2rem;
  text-align: center;
}

.section-title {
  color: var(--text);
  margin-bottom: 0.5rem;
  font-size: 2rem;
  font-weight: 700;
}

.subtitle {
  color: var(--text-secondary);
  font-size: 1.1rem;
  margin-bottom: 2rem;
}

.playlist-actions {
  margin-bottom: 2rem;
  display: flex;
  justify-content: flex-end;
}

.create-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
}

.playlists-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.5rem;
}

.playlist-card {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  border: 1px solid var(--border);
}

.playlist-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.create-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 250px;
  cursor: pointer;
  background-color: var(--accent-soft);
  border: 2px dashed var(--accent);
}

.create-card:hover {
  background-color: var(--accent-soft);
}

.create-icon {
  color: var(--accent);
  margin-bottom: 1rem;
}

.create-card p {
  color: var(--accent);
  font-weight: 600;
}

.playlist-cover {
  position: relative;
  height: 150px;
  overflow: hidden;
}

.playlist-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.playlist-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 50%);
  opacity: 0;
  transition: opacity 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.playlist-cover:hover .playlist-overlay {
  opacity: 1;
}

.play-button {
  background-color: var(--accent);
  color: white;
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s ease, background-color 0.2s ease;
}

.play-button:hover {
  transform: scale(1.1);
  background-color: var(--accent-hover);
}

.playlist-info {
  padding: 1rem;
}

.playlist-info h3 {
  margin: 0 0 0.5rem 0;
  color: var(--text);
  font-size: 1.1rem;
}

.playlist-info .song-count, .playlist-info .duration {
  color: var(--text-secondary);
  margin: 0 0 0.25rem 0;
  font-size: 0.875rem;
}

.playlist-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 0 1rem 1rem;
}

.action-button {
  background-color: transparent;
  border: none;
  color: var(--text-tertiary);
  cursor: pointer;
  transition: color 0.3s;
  padding: 0.5rem;
  border-radius: var(--border-radius);
}

.action-button:hover {
  color: var(--accent);
  background-color: var(--accent-soft);
}

@media (max-width: 768px) {
  .playlists-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  }
}

@media (max-width: 480px) {
  .playlists-grid {
    grid-template-columns: 1fr;
  }
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background-color: #1e1e1e;
  border-radius: 8px;
  padding: 2rem;
  width: 100%;
  max-width: 500px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

.modal-content h2 {
  margin-top: 0;
  margin-bottom: 1.5rem;
  color: #ffffff;
}

.form-group {
  margin-bottom: 1.25rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #e0e0e0;
}

.form-group input, .form-group textarea, .form-group select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #333;
  border-radius: 4px;
  background-color: #2a2a2a;
  color: #ffffff;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1.5rem;
}

.cancel-button {
  background-color: transparent;
  color: #a0a0a0;
  border: 1px solid #333;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.cancel-button:hover {
  background-color: #2a2a2a;
}

.submit-button {
  background-color: #6c5ce7;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.submit-button:hover {
  background-color: #5b4bc4;
}
</style>