<template>
  <div class="room-queue">
    <div class="queue-header">
      <h2>Song Queue</h2>
      <button @click="showAddSongModal = true" class="add-song-btn">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        Add Song
      </button>
    </div>

    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Loading queue...</p>
    </div>

    <div v-else-if="error" class="error-container">
      <p>{{ error }}</p>
    </div>

    <div v-else-if="queue.length === 0" class="empty-queue">
      <p>No songs in queue. Add a song to get started!</p>
    </div>

    <div v-else class="queue-list">
      <div class="sort-controls">
        <button @click="toggleSortByVotes" class="sort-button" :class="{ 'active': sortByVotes }">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
          </svg>
          Sort by votes
        </button>
      </div>
      <div 
        v-for="(item, index) in sortedQueue" 
        :key="item.id" 
        class="queue-item"
        :class="{ 'current': item.status === 'current' }"
      >
        <div class="queue-number">{{ index + 1 }}</div>
        <div class="queue-info">
          <h3>{{ item.title }}</h3>
          <p>{{ item.artist }}</p>
          <div class="queue-meta">
            <span class="added-by">Added by {{ item.addedByName }}</span>
            <span class="status-badge" :class="item.status">{{ item.status }}</span>
            <div class="vote-container">
              <button 
                @click.stop="voteForSong(item.id)" 
                class="vote-button"
                :class="{ 'voted': hasVoted(item) }"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                </svg>
                <span>{{ item.votes || 0 }}</span>
              </button>
            </div>
          </div>
        </div>
        <div class="queue-actions" v-if="isHost">
          <button 
            v-if="item.status === 'pending'" 
            @click="updateQueueItem(item.id, 'current')"
            class="play-btn"
            :disabled="hasCurrentSong && item.status !== 'current'"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
          </button>
          <button 
            v-if="item.status === 'current'" 
            @click="updateQueueItem(item.id, 'completed')"
            class="complete-btn"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </button>
          <button 
            @click="updateQueueItem(item.id, 'skipped')"
            class="skip-btn"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="5 4 15 12 5 20 5 4"></polygon>
              <line x1="19" y1="5" x2="19" y2="19"></line>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Add Song Modal -->
    <div v-if="showAddSongModal" class="modal-overlay">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Add Song to Queue</h2>
          <button class="close-button" @click="closeAddSongModal">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        
        <div class="search-container">
          <div class="input-container">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input 
              type="text" 
              v-model="searchQuery" 
              placeholder="Search for songs..." 
              @input="searchSongs"
            />
          </div>
          
          <div class="advanced-search-toggle" @click="showAdvancedSearch = !showAdvancedSearch">
            <span>{{ showAdvancedSearch ? 'Hide' : 'Show' }} advanced search</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" :class="{ 'rotated': showAdvancedSearch }">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </div>
          
          <div v-if="showAdvancedSearch" class="advanced-search-filters">
            <div class="filter-group">
              <label for="artist-filter">Artist</label>
              <select id="artist-filter" v-model="artistFilter" @change="applyFilters">
                <option value="">All Artists</option>
                <option v-for="artist in availableArtists" :key="artist" :value="artist">{{ artist }}</option>
              </select>
            </div>
            
            <div class="filter-group">
              <label for="genre-filter">Genre</label>
              <select id="genre-filter" v-model="genreFilter" @change="applyFilters">
                <option value="">All Genres</option>
                <option v-for="genre in availableGenres" :key="genre" :value="genre">{{ genre }}</option>
              </select>
            </div>
          </div>
        </div>
        
        <div v-if="searchLoading" class="loading-container">
          <div class="loading-spinner"></div>
          <p>Searching...</p>
        </div>
        
        <div v-else-if="searchError" class="error-container">
          <p>{{ searchError }}</p>
        </div>
        
        <div v-else-if="searchResults.length === 0 && searchQuery.length > 0" class="empty-results">
          <p>No songs found matching "{{ searchQuery }}"</p>
        </div>
        
        <div v-else-if="searchResults.length > 0" class="search-results">
          <div 
            v-for="song in searchResults" 
            :key="song.id" 
            class="search-result-item"
            @click="selectSong(song)"
          >
            <div class="song-cover">
              <img :src="song.coverUrl || 'https://via.placeholder.com/50'" :alt="song.title" />
            </div>
            <div class="song-info">
              <h3>{{ song.title }}</h3>
              <p>{{ song.artist }}</p>
            </div>
            <div class="song-duration">{{ song.duration }}</div>
          </div>
        </div>
        
        <div v-else class="search-prompt">
          <p>Type to search for songs</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRoomsStore } from '../../stores/rooms';
import { useSongStore } from '../../stores/songs';
import { getAuth } from 'firebase/auth';

const props = defineProps<{
  roomId: string;
}>();

const roomsStore = useRoomsStore();
const songStore = useSongStore();
const auth = getAuth();

// Queue state
const queue = computed(() => roomsStore.queue);
const loading = computed(() => roomsStore.loading);
const error = computed(() => roomsStore.error);

// Search state
const searchQuery = ref('');
const searchResults = ref<any[]>([]);
const searchLoading = ref(false);
const searchError = ref<string | null>(null);
const showAddSongModal = ref(false);
const sortByVotes = ref(false);
const showAdvancedSearch = ref(false);
const artistFilter = ref('');
const genreFilter = ref('');
const allSearchResults = ref<any[]>([]);
const availableArtists = computed(() => [...new Set(songStore.songs.map(song => song.artist))]);
const availableGenres = computed(() => [...new Set(songStore.songs.filter(song => song.genre).map(song => song.genre))]);

// Sorted queue based on votes
const sortedQueue = computed(() => {
  if (sortByVotes.value) {
    return [...queue.value].sort((a, b) => (b.votes || 0) - (a.votes || 0));
  }
  return queue.value;
});

// Toggle sort by votes
const toggleSortByVotes = () => {
  sortByVotes.value = !sortByVotes.value;
};

// Check if user is host
const isHost = computed(() => {
  const currentRoom = roomsStore.getRoomById(props.roomId);
  const currentUser = auth.currentUser;
  return currentRoom && currentUser && currentRoom.hostId === currentUser.uid;
});

// Check if there's already a current song
const hasCurrentSong = computed(() => {
  return queue.value.some(item => item.status === 'current');
});

// Fetch queue on mount
onMounted(() => {
  roomsStore.fetchQueue(props.roomId);
  songStore.fetchSongs();
});

// Clean up listeners on unmount
onUnmounted(() => {
  if (roomsStore.cleanupListeners) {
    roomsStore.cleanupListeners();
  }
});

// Search songs
const searchSongs = async () => {
  if (searchQuery.value.length < 2) {
    searchResults.value = [];
    allSearchResults.value = [];
    return;
  }
  
  try {
    searchLoading.value = true;
    searchError.value = null;
    
    await songStore.searchSongs(searchQuery.value);
    allSearchResults.value = songStore.songs;
    applyFilters();
  } catch (err: any) {
    searchError.value = err.message || 'Error searching songs';
    console.error('Error searching songs:', err);
  } finally {
    searchLoading.value = false;
  }
};

// Apply filters to search results
const applyFilters = () => {
  if (allSearchResults.value.length === 0) {
    searchResults.value = [];
    return;
  }
  
  searchResults.value = allSearchResults.value.filter(song => {
    // Apply artist filter
    if (artistFilter.value && song.artist !== artistFilter.value) {
      return false;
    }
    
    // Apply genre filter
    if (genreFilter.value && song.genre !== genreFilter.value) {
      return false;
    }
    
    return true;
  });
};

// Add song to queue
const selectSong = async (song: any) => {
  try {
    // Ajouter une classe d'animation à l'élément sélectionné
    const element = event?.currentTarget as HTMLElement;
    if (element) {
      element.classList.add('song-selected');
      // Attendre la fin de l'animation avant de fermer le modal
      setTimeout(() => {
        roomsStore.addToQueue(props.roomId, {
          songId: song.id,
          title: song.title,
          artist: song.artist
        }).then(() => {
          closeAddSongModal();
        });
      }, 300);
    } else {
      await roomsStore.addToQueue(props.roomId, {
        songId: song.id,
        title: song.title,
        artist: song.artist
      });
      closeAddSongModal();
    }
  } catch (err: any) {
    console.error('Error adding song to queue:', err);
  }
};

// Update queue item status
const updateQueueItem = async (queueItemId: string, status: 'pending' | 'current' | 'completed' | 'skipped') => {
  try {
    await roomsStore.updateQueueItem(props.roomId, queueItemId, status);
  } catch (err: any) {
    console.error('Error updating queue item:', err);
  }
};

// Vote for a song
const voteForSong = async (queueItemId: string) => {
  try {
    await roomsStore.voteForQueueItem(props.roomId, queueItemId);
  } catch (err: any) {
    console.error('Error voting for song:', err);
  }
};

// Check if current user has voted for a song
const hasVoted = (item: any) => {
  const currentUser = auth.currentUser;
  if (!currentUser || !item.votedBy) return false;
  return item.votedBy.includes(currentUser.uid);
};

// Close add song modal
const closeAddSongModal = () => {
  showAddSongModal.value = false;
  searchQuery.value = '';
  searchResults.value = [];
};
</script>

<style scoped>
.room-queue {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  border: 1px solid var(--border-color);
  overflow: hidden;
  height: 100%;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.queue-header {
  padding: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--border-color);
}

.queue-header h2 {
  margin: 0;
  font-size: 1.2rem;
  color: var(--text-primary);
}

.add-song-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background-color: var(--accent-primary);
  color: white;
  border: none;
  border-radius: var(--border-radius);
  font-size: 0.9rem;
  cursor: pointer;
  transition: all var(--animation-speed) ease;
}

.add-song-btn:hover {
  background-color: var(--accent-secondary);
}

.loading-container, .error-container, .empty-queue {
  padding: 2rem;
  text-align: center;
  color: var(--text-secondary);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(var(--accent-primary-rgb), 0.3);
  border-radius: 50%;
  border-top-color: var(--accent-primary);
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.queue-list {
  flex: 1;
  overflow-y: auto;
}

.queue-item {
  display: flex;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid var(--border-color);
  transition: all var(--animation-speed) ease;
  position: relative;
  overflow: hidden;
}

.queue-item:hover {
  background-color: var(--surface-variant);
  transform: translateX(5px);
}

.queue-item.current {
  background-color: rgba(var(--accent-primary-rgb), 0.1);
  border-left: 4px solid var(--accent-primary);
}

.queue-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 0;
  background-color: rgba(var(--accent-primary-rgb), 0.05);
  transition: width 0.3s ease;
}

.queue-item:hover::before {
  width: 100%;
}

.queue-number {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--surface-variant);
  color: var(--text-secondary);
  border-radius: 50%;
  margin-right: 1rem;
  font-size: 0.9rem;
}

.queue-info {
  flex: 1;
}

.queue-info h3 {
  margin: 0 0 0.3rem 0;
  font-size: 1.1rem;
  color: var(--text-primary);
}

.queue-info p {
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.queue-meta {
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.8rem;
}

.added-by {
  color: var(--text-tertiary);
}

.status-badge {
  padding: 0.2rem 0.5rem;
  border-radius: 12px;
  font-size: 0.7rem;
  text-transform: uppercase;
  font-weight: 600;
}

.status-badge.pending {
  background-color: rgba(var(--info-rgb), 0.2);
  color: var(--info);
}

.status-badge.current {
  background-color: rgba(var(--success-rgb), 0.2);
  color: var(--success);
}

.status-badge.completed {
  background-color: rgba(var(--accent-primary-rgb), 0.2);
  color: var(--accent-primary);
}

.status-badge.skipped {
  background-color: rgba(var(--warning-rgb), 0.2);
  color: var(--warning);
}

.vote-container {
  margin-left: auto;
}

.vote-button {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.2rem 0.5rem;
  border-radius: 12px;
  background-color: rgba(var(--info-rgb), 0.1);
  color: var(--text-secondary);
  border: none;
  cursor: pointer;
  transition: all var(--animation-speed) ease;
  font-size: 0.8rem;
}

.vote-button:hover {
  background-color: rgba(var(--info-rgb), 0.2);
  transform: scale(1.05);
}

.vote-button.voted {
  background-color: rgba(var(--accent-primary-rgb), 0.2);
  color: var(--accent-primary);
}

.vote-button.voted svg {
  fill: var(--accent-primary);
  stroke: var(--accent-primary);
}

.sort-controls {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 0.5rem;
}

.sort-button {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.3rem 0.8rem;
  border-radius: 12px;
  background-color: rgba(var(--info-rgb), 0.1);
  color: var(--text-secondary);
  border: none;
  cursor: pointer;
  transition: all var(--animation-speed) ease;
  font-size: 0.85rem;
}

.sort-button:hover {
  background-color: rgba(var(--info-rgb), 0.2);
}

.sort-button.active {
  background-color: rgba(var(--accent-primary-rgb), 0.2);
  color: var(--accent-primary);
}

.sort-button.active svg {
  fill: var(--accent-primary);
  stroke: var(--accent-primary);
}

.queue-actions {
  display: flex;
  gap: 0.5rem;
}

.queue-actions button {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  cursor: pointer;
  transition: all var(--animation-speed) ease;
}

.play-btn {
  background-color: rgba(var(--success-rgb), 0.2);
  color: var(--success);
}

.play-btn:hover {
  background-color: rgba(var(--success-rgb), 0.3);
}

.complete-btn {
  background-color: rgba(var(--accent-primary-rgb), 0.2);
  color: var(--accent-primary);
}

.complete-btn:hover {
  background-color: rgba(var(--accent-primary-rgb), 0.3);
}

.skip-btn {
  background-color: rgba(var(--warning-rgb), 0.2);
  color: var(--warning);
}

.skip-btn:hover {
  background-color: rgba(var(--warning-rgb), 0.3);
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
  backdrop-filter: blur(4px);
}

.modal-content {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  border: 1px solid var(--border-color);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.modal-header h2 {
  font-size: 1.5rem;
  color: var(--text-primary);
  margin: 0;
}

.close-button {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all var(--animation-speed) ease;
}

.close-button:hover {
  background-color: var(--surface-variant);
  color: var(--text-primary);
}

.search-container {
  margin-bottom: 1.5rem;
}

.input-container {
  position: relative;
  display: flex;
  align-items: center;
}

.input-container svg {
  position: absolute;
  left: 12px;
  color: var(--text-secondary);
}

.input-container input {
  width: 100%;
  padding: 0.75rem 0.75rem 0.75rem 2.5rem;
  border-radius: var(--border-radius);
  border: 1px solid var(--border-color);
  background-color: var(--input-bg);
  color: var(--text-primary);
  font-size: 1rem;
  transition: all var(--animation-speed) ease;
}

.advanced-search-toggle {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 0.5rem;
  cursor: pointer;
  color: var(--text-secondary);
  font-size: 0.85rem;
  transition: all var(--animation-speed) ease;
}

.advanced-search-toggle:hover {
  color: var(--accent-primary);
}

.advanced-search-toggle svg {
  transition: transform var(--animation-speed) ease;
}

.advanced-search-toggle svg.rotated {
  transform: rotate(180deg);
}

.advanced-search-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1rem;
  padding: 1rem;
  background-color: rgba(var(--background-secondary-rgb), 0.5);
  border-radius: 8px;
  animation: slideDown var(--animation-speed) ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
  min-width: 150px;
}

.filter-group label {
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.filter-group select {
  padding: 0.5rem;
  border-radius: 6px;
  border: 1px solid rgba(var(--border-rgb), 0.2);
  background-color: rgba(var(--background-primary-rgb), 0.8);
  color: var(--text-primary);
  outline: none;
  transition: all var(--animation-speed) ease;
}

.filter-group select:focus {
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 2px rgba(var(--accent-primary-rgb), 0.2);
}

.input-container input:focus {
  outline: none;
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 2px rgba(var(--accent-primary-rgb), 0.2);
}

.search-results {
  max-height: 400px;
  overflow-y: auto;
}

.search-result-item {
  display: flex;
  align-items: center;
  padding: 0.75rem;
  border-radius: var(--border-radius);
  cursor: pointer;
  transition: background-color var(--animation-speed) ease;
}

.search-result-item:hover {
  background-color: var(--surface-variant);
}

.song-cover {
  width: 50px;
  height: 50px;
  border-radius: var(--border-radius);
  overflow: hidden;
  margin-right: 1rem;
}

.song-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.song-info {
  flex: 1;
}

.song-info h3 {
  margin: 0 0 0.3rem 0;
  font-size: 1rem;
  color: var(--text-primary);
}

.song-info p {
  margin: 0;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.song-duration {
  color: var(--text-tertiary);
  font-size: 0.9rem;
}

.empty-results, .search-prompt {
  padding: 2rem;
  text-align: center;
  color: var(--text-secondary);
}

/* Animation pour la sélection de chanson */
.song-selected {
  animation: pulse-select 0.3s ease-in-out;
  background-color: rgba(var(--accent-primary-rgb), 0.1);
}

@keyframes pulse-select {
  0% {
    transform: scale(1);
    background-color: transparent;
  }
  50% {
    transform: scale(1.03);
    background-color: rgba(var(--accent-primary-rgb), 0.2);
  }
  100% {
    transform: scale(1);
    background-color: rgba(var(--accent-primary-rgb), 0.1);
  }
}

@media (max-width: 768px) {
  .modal-content {
    width: 95%;
    padding: 1rem;
  }
  
  .queue-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .queue-number {
    margin-bottom: 0.5rem;
  }
  
  .queue-actions {
    margin-top: 1rem;
    align-self: flex-end;
  }
}
</style>