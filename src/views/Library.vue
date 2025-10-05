<template>
  <div class="library-container">
    <section class="hero-section">
      <h1 class="section-title">{{ $t('songLibrary') }}</h1>
      <p class="subtitle">{{ $t('browseSongs') }}</p>
    </section>
    
    <div class="search-container">
      <div class="search-bar">
        <div class="search-input-container">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-icon">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input 
            type="text" 
            v-model="searchQuery" 
            placeholder="{{ $t('searchSongs') }}" 
            @input="searchSongs"
          />
        </div>
        <button class="upload-button" @click="openUploadModal">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          {{ $t('upload') }}
        </button>
      </div>
      
      <div class="filter-options">
        <div class="filter-group">
          <label>Category</label>
          <select v-model="filterCategory">
            <option value="all">All Categories</option>
            <option value="pop">Pop</option>
            <option value="rock">Rock</option>
            <option value="hiphop">Hip Hop</option>
            <option value="country">Country</option>
            <option value="rnb">R&B</option>
          </select>
        </div>
        
        <div class="filter-group">
          <label>Sort by</label>
          <select v-model="sortOption">
            <option value="title">Title</option>
            <option value="artist">Artist</option>
            <option value="releaseDate">Release Date</option>
            <option value="popularity">Popularity</option>
          </select>
        </div>
      </div>
    </div>
    
    <div class="song-grid">
      <div v-for="song in songs" :key="song.id" class="song-card">
        <div class="song-image">
          <img :src="song.albumCover || 'https://via.placeholder.com/150'" alt="Album Cover" />
          <div class="song-overlay">
            <button class="play-button" @click="playSong(song)">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
            </button>
          </div>
        </div>
        <div class="song-info">
          <h3>{{ song.title }}</h3>
          <p class="artist">{{ song.artist }}</p>
          <p class="album">{{ song.album }}</p>
          <p class="year">{{ song.releaseYear }}</p>
        </div>
        <div class="song-actions">
          <button @click="addToPlaylist(song)" title="Add to Playlist" class="action-button">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </button>
          <button @click="addToQueue(song)" title="Add to Queue" class="action-button">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="8" y1="6" x2="21" y2="6"></line>
              <line x1="8" y1="12" x2="21" y2="12"></line>
              <line x1="8" y1="18" x2="21" y2="18"></line>
              <line x1="3" y1="6" x2="3.01" y2="6"></line>
              <line x1="3" y1="12" x2="3.01" y2="12"></line>
              <line x1="3" y1="18" x2="3.01" y2="18"></line>
            </svg>
          </button>
          <SocialShare 
            itemType="song" 
            :itemId="song.id" 
            :itemName="song.title" 
          />
        </div>
      </div>
    </div>
    
    <div v-if="loading" class="loading-indicator">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="loading-icon">
        <line x1="12" y1="2" x2="12" y2="6"></line>
        <line x1="12" y1="18" x2="12" y2="22"></line>
        <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
        <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
        <line x1="2" y1="12" x2="6" y2="12"></line>
        <line x1="18" y1="12" x2="22" y2="12"></line>
        <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line>
        <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
      </svg>
      <p>Loading songs...</p>
    </div>
    
    <!-- Upload Modal -->
    <div v-if="showUploadModal" class="modal-overlay">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Upload Audio Files</h2>
          <button class="close-button" @click="showUploadModal = false">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        
        <form @submit.prevent="uploadFiles">
          <div class="upload-area" 
               @dragover.prevent="dragOver" 
               @dragleave.prevent="dragLeave" 
               @drop.prevent="dropFiles"
               :class="{ 'active-dropzone': isDragging }">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            <p>Drag and drop audio files here or</p>
            <label class="file-input-label">
              Browse Files
              <input 
                type="file" 
                ref="fileInput" 
                multiple 
                accept="audio/*" 
                @change="handleFileSelect" 
                class="file-input"
              />
            </label>
            <p class="file-types">Supported formats: MP3, WAV, OGG, FLAC</p>
          </div>
          
          <div v-if="selectedFiles.length > 0" class="selected-files">
            <h3>Selected Files ({{ selectedFiles.length }})</h3>
            <ul class="file-list">
              <li v-for="(file, index) in selectedFiles" :key="index" class="file-item">
                <div class="file-info">
                  <span class="file-name">{{ file.name }}</span>
                  <span class="file-size">{{ formatFileSize(file.size) }}</span>
                </div>
                <button type="button" class="remove-file" @click="removeFile(index)">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </li>
            </ul>
          </div>
          
          <div class="upload-progress" v-if="isUploading">
            <div class="progress-bar">
              <div class="progress-fill" :style="{ width: uploadProgress + '%' }"></div>
            </div>
            <span class="progress-text">{{ uploadProgress }}%</span>
          </div>
          
          <div class="modal-actions">
            <button type="button" class="cancel-button" @click="showUploadModal = false">Cancel</button>
            <button 
              type="submit" 
              class="upload-submit-button" 
              :disabled="selectedFiles.length === 0 || isUploading"
            >
              <svg v-if="!isUploading" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
              </svg>
              {{ isUploading ? 'Uploading...' : 'Upload Files' }}
            </button>
          </div>
        </form>
      </div>
    </div>
    
    <div v-if="!loading && songs.length === 0" class="no-results">
      <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="8" y1="12" x2="16" y2="12"></line>
      </svg>
      <p>No songs found matching your search criteria.</p>
      <button class="btn-secondary" @click="resetFilters">Reset Filters</button>
    </div>
  </div>
  
  <!-- Upload Modal -->
  <div v-if="showUploadModal" class="upload-modal-overlay">
    <div class="upload-modal-content">
      <div class="upload-modal-header">
        <h2>Upload Audio Files</h2>
        <button class="upload-modal-close" @click="showUploadModal = false">×</button>
      </div>
      <div class="upload-modal-body">
        <div 
          class="drop-area" 
          :class="{ 'dragging': isDragging }"
          @dragover.prevent="dragOver"
          @dragleave.prevent="dragLeave"
          @drop.prevent="dropFiles"
        >
          <p>Drag and drop audio files here</p>
          <div class="file-input-container">
            <label class="file-input-label">
              Browse Files
              <input 
                type="file" 
                class="file-input" 
                accept="audio/*" 
                multiple 
                @change="handleFileSelect"
              />
            </label>
          </div>
        </div>
        
        <div v-if="selectedFiles.length > 0" class="selected-files">
          <div v-for="(file, index) in selectedFiles" :key="index" class="file-item">
            <div class="file-info">
              <span class="file-name">{{ file.name }}</span>
              <span class="file-size">{{ formatFileSize(file.size) }}</span>
            </div>
            <button class="remove-file" @click="removeFile(index)" :disabled="isUploading">×</button>
          </div>
        </div>
        
        <div v-if="isUploading" class="progress-container">
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: uploadProgress + '%' }"></div>
          </div>
          <div class="progress-text">{{ uploadProgress }}%</div>
        </div>
      </div>
      <div class="upload-modal-actions">
        <button class="cancel-button" @click="showUploadModal = false" :disabled="isUploading">Cancel</button>
        <button 
          class="upload-submit" 
          @click="uploadFiles" 
          :disabled="selectedFiles.length === 0 || isUploading"
        >
          Upload
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import SocialShare from '../components/SocialShare.vue'

interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  releaseYear: number;
  category: string;
  albumCover?: string;
  duration: number;
  popularity: number;
}

const songs = ref<Song[]>([])
const loading = ref(true)
const searchQuery = ref('')
const filterCategory = ref('all')
const sortOption = ref('title')
const showUploadModal = ref(false)
const selectedFiles = ref<File[]>([])
const isDragging = ref(false)
const isUploading = ref(false)
const uploadProgress = ref(0)

// Mock data for initial development
const mockSongs: Song[] = [
  {
    id: '1',
    title: 'Bohemian Rhapsody',
    artist: 'Queen',
    album: 'A Night at the Opera',
    releaseYear: 1975,
    category: 'rock',
    albumCover: 'https://via.placeholder.com/150',
    duration: 354,
    popularity: 98
  },
  {
    id: '2',
    title: 'Billie Jean',
    artist: 'Michael Jackson',
    album: 'Thriller',
    releaseYear: 1982,
    category: 'pop',
    albumCover: 'https://via.placeholder.com/150',
    duration: 294,
    popularity: 95
  },
  {
    id: '3',
    title: 'Sweet Child O\' Mine',
    artist: 'Guns N\' Roses',
    album: 'Appetite for Destruction',
    releaseYear: 1987,
    category: 'rock',
    albumCover: 'https://via.placeholder.com/150',
    duration: 356,
    popularity: 92
  },
  {
    id: '4',
    title: 'Lose Yourself',
    artist: 'Eminem',
    album: '8 Mile Soundtrack',
    releaseYear: 2002,
    category: 'hiphop',
    albumCover: 'https://via.placeholder.com/150',
    duration: 326,
    popularity: 94
  },
  {
    id: '5',
    title: 'I Will Always Love You',
    artist: 'Whitney Houston',
    album: 'The Bodyguard Soundtrack',
    releaseYear: 1992,
    category: 'rnb',
    albumCover: 'https://via.placeholder.com/150',
    duration: 273,
    popularity: 96
  },
  {
    id: '6',
    title: 'Country Roads',
    artist: 'John Denver',
    album: 'Poems, Prayers & Promises',
    releaseYear: 1971,
    category: 'country',
    albumCover: 'https://via.placeholder.com/150',
    duration: 198,
    popularity: 91
  }
]

onMounted(async () => {
  try {
    // In a real app, we would fetch from Firestore
    // For now, use mock data
    songs.value = mockSongs
    loading.value = false
  } catch (error) {
    console.error('Error fetching songs:', error)
    loading.value = false
  }
})

const searchSongs = () => {
  if (!searchQuery.value && filterCategory.value === 'all') {
    songs.value = mockSongs
    return
  }
  
  const query = searchQuery.value.toLowerCase()
  const filtered = mockSongs.filter(song => {
    const matchesSearch = 
      song.title.toLowerCase().includes(query) ||
      song.artist.toLowerCase().includes(query) ||
      song.album.toLowerCase().includes(query)
    
    const matchesCategory = 
      filterCategory.value === 'all' || 
      song.category === filterCategory.value
    
    return matchesSearch && matchesCategory
  })
  
  // Sort the results
  filtered.sort((a, b) => {
    switch (sortOption.value) {
      case 'title':
        return a.title.localeCompare(b.title)
      case 'artist':
        return a.artist.localeCompare(b.artist)
      case 'releaseDate':
        return a.releaseYear - b.releaseYear
      case 'popularity':
        return b.popularity - a.popularity
      default:
        return 0
    }
  })
  
  songs.value = filtered
}

const playSong = (song: Song) => {
  console.log('Playing song:', song.title)
  // In a real app, this would trigger the media player
}

const addToPlaylist = (song: Song) => {
  console.log('Adding to playlist:', song.title)
  // In a real app, this would open a modal to select a playlist
}

const addToQueue = (song: Song) => {
  console.log('Adding to queue:', song.title)
  // In a real app, this would add the song to the current queue
}

const resetFilters = () => {
  searchQuery.value = ''
  filterCategory.value = 'all'
  sortOption.value = 'title'
  searchSongs()
}

// File upload functions
const openUploadModal = () => {
  showUploadModal.value = true
  selectedFiles.value = []
  uploadProgress.value = 0
  isUploading.value = false
}

const handleFileSelect = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files) {
    const newFiles = Array.from(input.files)
    selectedFiles.value = [...selectedFiles.value, ...newFiles]
  }
}

const dragOver = () => {
  isDragging.value = true
}

const dragLeave = () => {
  isDragging.value = false
}

const dropFiles = (event: DragEvent) => {
  isDragging.value = false
  if (event.dataTransfer?.files) {
    const newFiles = Array.from(event.dataTransfer.files)
    selectedFiles.value = [...selectedFiles.value, ...newFiles.filter(file => file.type.startsWith('audio/'))]
  }
}

const removeFile = (index: number) => {
  selectedFiles.value.splice(index, 1)
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const uploadFiles = async () => {
  if (selectedFiles.value.length === 0) return
  
  isUploading.value = true
  uploadProgress.value = 0
  
  try {
    const totalFiles = selectedFiles.value.length
    const uploadedSongs: Song[] = []
    
    // Importer les fonctions Firebase Storage
    const { ref, uploadBytesResumable, getDownloadURL } = await import('firebase/storage')
    const { storage, db } = await import('../firebase/config')
    const { collection, addDoc, serverTimestamp } = await import('firebase/firestore')
    
    for (let i = 0; i < totalFiles; i++) {
      const file = selectedFiles.value[i]
      const fileType = file.type.startsWith('audio/') ? 'audio' : 'video'
      const fileExtension = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 15)}.${fileExtension}`
      
      // Créer une référence dans Firebase Storage
      const songRef = ref(storage, `songs/${fileType}/${fileName}`)
      
      // Uploader le fichier avec suivi de progression
      const uploadTask = uploadBytesResumable(songRef, file)
      
      // Suivre la progression de l'upload
      await new Promise((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            // Calculer la progression pour ce fichier
            const fileProgress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100
            // Calculer la progression globale
            uploadProgress.value = Math.floor(((i / totalFiles) * 100) + (fileProgress / totalFiles))
          },
          (error) => {
            console.error('Upload error:', error)
            reject(error)
          },
          async () => {
            // Upload terminé avec succès
            try {
              // Obtenir l'URL de téléchargement
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref)
              
              // Créer un document dans Firestore
              const songData = {
                title: file.name.replace(/\.[^/.]+$/, ""), // Enlever l'extension
                artist: 'Unknown Artist', // À modifier par l'utilisateur plus tard
                album: 'Uploaded Songs',
                releaseYear: new Date().getFullYear(),
                category: 'uploaded',
                duration: 180, // Durée par défaut
                popularity: 50,
                filePath: downloadURL,
                mediaType: fileType,
                uploadedAt: serverTimestamp(),
                fileSize: file.size
              }
              
              // Ajouter à Firestore
              const docRef = await addDoc(collection(db, 'songs'), songData)
              
              // Ajouter à la liste locale
              const newSong: Song = {
                id: docRef.id,
                ...songData,
                releaseYear: new Date().getFullYear(), // Convertir timestamp en année
              }
              
              uploadedSongs.push(newSong)
              resolve(null)
            } catch (error) {
              console.error('Error creating song document:', error)
              reject(error)
            }
          }
        )
      })
    }
    
    // Ajouter les chansons uploadées à la liste
    songs.value = [...uploadedSongs, ...songs.value]
    
    // Terminer l'upload
    uploadProgress.value = 100
    setTimeout(() => {
      showUploadModal.value = false
      isUploading.value = false
      selectedFiles.value = []
    }, 1000)
    
  } catch (error) {
    console.error('Error uploading files:', error)
    isUploading.value = false
  }
}

// Theme integration
// Theme is applied globally
</script>

<style scoped>
.library-container {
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

.search-container {
  margin-bottom: 2rem;
}

.search-bar {
  margin-bottom: 1.5rem;
}

.search-input-container {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 1rem;
  color: var(--text-tertiary);
}

.search-input-container input {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 3rem;
  border: 1px solid var(--border);
  border-radius: var(--border-radius);
  background-color: var(--input-bg);
  color: var(--text);
  font-size: 1rem;
  transition: all 0.3s ease;
}
.search-input-container input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-soft);
}

.upload-button {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: var(--accent);
  color: white;
  border: none;
  border-radius: var(--border-radius);
  padding: 8px 16px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background-color 0.3s ease;
  margin-left: 16px;
}

.upload-button:hover {
  background-color: var(--accent-hover);
}

/* Upload Modal Styles */
.upload-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.upload-modal-content {
  background-color: var(--bg-secondary);
  border-radius: var(--border-radius);
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.upload-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid var(--border-color);
}

.upload-modal-header h2 {
  margin: 0;
  color: var(--text-primary);
  font-size: 1.5rem;
}

.upload-modal-close {
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 1.5rem;
  cursor: pointer;
}

.upload-modal-body {
  padding: 24px;
}

.drop-area {
  border: 2px dashed var(--border-color);
  border-radius: var(--border-radius);
  padding: 32px;
  text-align: center;
  margin-bottom: 24px;
  transition: all 0.3s ease;
}

.drop-area.dragging {
  border-color: var(--accent);
  background-color: var(--accent-soft);
}

.drop-area p {
  margin: 0 0 16px;
  color: var(--text-secondary);
}

.file-input-container {
  display: flex;
  justify-content: center;
}

.file-input-label {
  background-color: var(--accent);
  color: white;
  padding: 8px 16px;
  border-radius: var(--border-radius);
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.file-input-label:hover {
  background-color: var(--accent-hover);
}

.file-input {
  display: none;
}

.selected-files {
  margin-top: 24px;
}

.file-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background-color: var(--bg-tertiary);
  border-radius: var(--border-radius);
  margin-bottom: 8px;
}

.file-info {
  display: flex;
  flex-direction: column;
}

.file-name {
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.file-size {
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.remove-file {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  transition: color 0.3s ease;
}

.remove-file:hover {
  color: var(--danger);
}

.progress-container {
  margin-top: 24px;
}

.progress-bar {
  height: 8px;
  background-color: var(--bg-tertiary);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background-color: var(--accent);
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 0.9rem;
  color: var(--text-secondary);
  text-align: right;
}

.upload-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  padding: 16px 24px;
  border-top: 1px solid var(--border-color);
}

.cancel-button {
  background-color: var(--bg-tertiary);
  color: var(--text-primary);
  border: none;
  border-radius: var(--border-radius);
  padding: 8px 16px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.cancel-button:hover {
  background-color: var(--bg-quaternary);
}

.upload-submit {
  background-color: var(--accent);
  color: white;
  border: none;
  border-radius: var(--border-radius);
  padding: 8px 16px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.upload-submit:hover {
  background-color: var(--accent-hover);
}

.upload-submit:disabled {
  background-color: var(--bg-tertiary);
  color: var(--text-secondary);
  cursor: not-allowed;
}

.filter-options {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.filter-group {
  display: flex;
  flex-direction: column;
  min-width: 200px;
}

.filter-group label {
  margin-bottom: 0.5rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.filter-group select {
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: var(--border-radius);
  background-color: var(--input-bg);
  color: var(--text);
  font-size: 0.875rem;
  transition: all 0.3s ease;
}

.filter-group select:focus {
  outline: none;
  border-color: var(--accent);
}

.song-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.5rem;
}

.song-card {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  border: 1px solid var(--border);
}

.song-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.song-image {
  position: relative;
  height: 150px;
  overflow: hidden;
}

.song-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.song-overlay {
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

.song-image:hover .song-overlay {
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

.song-info {
  padding: 1rem;
}

.song-info h3 {
  margin: 0 0 0.5rem 0;
  color: var(--text);
  font-size: 1.1rem;
}

.song-info .artist {
  color: var(--accent);
  margin: 0 0 0.25rem 0;
  font-weight: 500;
}

.song-info .album, .song-info .year {
  color: var(--text-secondary);
  margin: 0 0 0.25rem 0;
  font-size: 0.875rem;
}

.song-actions {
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

.loading-indicator, .no-results {
  text-align: center;
  padding: 3rem 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  color: var(--text-secondary);
}

.loading-icon {
  animation: spin 1.5s linear infinite;
  color: var(--accent);
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .song-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  }
  
  .filter-options {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .song-grid {
    grid-template-columns: 1fr;
  }
}
</style>