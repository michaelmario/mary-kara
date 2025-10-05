<template>
  <div class="container mx-auto px-4 py-8">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-3xl font-bold">Karaoke Rooms</h1>
      <button
        @click="showCreateModal = true"
        class="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition"
      >
        Create Room
      </button>
    </div>
    
    <div v-if="roomsStore.loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Loading rooms...</p>
    </div>
    
    <div v-else-if="roomsStore.error" class="error-container">
      <p>{{ roomsStore.error }}</p>
      <button @click="fetchRooms" class="retry-button">Retry</button>
    </div>
    
    <div v-else-if="roomsStore.rooms.length === 0" class="empty-container">
      <p>No rooms available. Be the first to create one!</p>
    </div>
    
    <div v-else class="rooms-grid">
      <div v-for="room in roomsStore.rooms" :key="room.id" class="room-card">
        <div class="room-status" :class="{ active: room.status === 'active' }">
          <span class="status-dot"></span>
          {{ room.status === 'active' ? 'Active' : 'Inactive' }}
        </div>
        <h3>{{ room.name }}</h3>
        <p class="room-host">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          Hosted by {{ room.hostName }}
        </p>
        <p class="room-participants">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
          {{ room.participantCount }} participants
        </p>
        <p class="room-description">{{ room.description }}</p>
        
        <div class="room-actions">
          <button 
            @click="navigateToRoom(room.id)" 
            class="join-button"
            :disabled="roomsStore.loading"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
              <polyline points="10 17 15 12 10 7"></polyline>
              <line x1="15" y1="12" x2="3" y2="12"></line>
            </svg>
            Join Room
          </button>
        </div>
      </div>
    </div>
    
    <!-- Create Room Modal -->
    <div v-if="showCreateModal" class="modal-overlay">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Create New Room</h2>
          <button class="close-button" @click="showCreateModal = false">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <form @submit.prevent="handleCreateRoom">
          <div class="form-group">
            <label for="roomName">Room Name</label>
            <div class="input-container">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
              <input 
                type="text" 
                id="roomName" 
                v-model="newRoom.name" 
                required
                placeholder="Enter room name"
              />
            </div>
          </div>
          
          <div class="form-group">
            <label for="roomDescription">Description</label>
            <div class="input-container">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="21" y1="10" x2="3" y2="10"></line>
                <line x1="21" y1="6" x2="3" y2="6"></line>
                <line x1="21" y1="14" x2="3" y2="14"></line>
                <line x1="21" y1="18" x2="3" y2="18"></line>
              </svg>
              <textarea 
                id="roomDescription" 
                v-model="newRoom.description"
                rows="3"
                placeholder="Describe your room"
              ></textarea>
            </div>
          </div>
          
          <div class="form-group">
            <label for="roomPassword">Password (Optional)</label>
            <div class="input-container">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              <input 
                type="password" 
                id="roomPassword" 
                v-model="newRoom.password"
                placeholder="Leave empty for public room"
                autocomplete="new-password"
              />
            </div>
          </div>
          
          <div class="form-group checkbox-group">
            <label class="checkbox-label">
              <input 
                type="checkbox" 
                v-model="newRoom.isPrivate"
              />
              <span class="checkbox-text">Private Room (Invite Only)</span>
            </label>
          </div>
          
          <div class="form-group">
            <label for="maxParticipants">Max Participants</label>
            <div class="input-container">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              <input 
                type="number" 
                id="maxParticipants" 
                v-model="newRoom.maxParticipants"
                min="2"
                max="50"
                placeholder="20"
              />
            </div>
          </div>
          
          <div class="modal-actions">
            <button type="button" class="cancel-button" @click="showCreateModal = false">
              Cancel
            </button>
            <button 
              type="submit" 
              class="submit-button"
              :disabled="roomsStore.loading"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 5v14M5 12h14"></path>
              </svg>
              Create Room
            </button>
          </div>
        </form>
      </div>
    </div>
    
    <!-- Password Modal -->
    <div v-if="showPasswordModal" class="modal-overlay">
      <div class="modal-content password-modal">
        <div class="modal-header">
          <h2>Enter Room Password</h2>
          <button class="close-button" @click="showPasswordModal = false">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <form @submit.prevent="submitPassword">
          <div class="form-group">
            <label for="password">Password</label>
            <div class="input-container">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              <input 
                type="password" 
                id="password" 
                v-model="roomPassword"
                required
                placeholder="Enter room password"
                autocomplete="current-password"
              />
            </div>
            <p v-if="passwordError" class="error-message">{{ passwordError }}</p>
          </div>
          
          <div class="modal-actions">
            <button type="button" class="cancel-button" @click="showPasswordModal = false">
              Cancel
            </button>
            <button 
              type="submit" 
              class="submit-button"
              :disabled="roomsStore.loading"
            >
              Join Room
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { getAuth } from 'firebase/auth'
import { useRoomsStore } from '../stores/rooms'
import { useUserStore } from '../stores/user'

const router = useRouter()
const roomsStore = useRoomsStore()
const userStore = useUserStore()

// Simple toast notification function
const toast = {
  success: (message: string) => {
    console.log('Success:', message)
    alert(message)
  },
  error: (message: string) => {
    console.error('Error:', message)
    alert('Error: ' + message)
  }
}

const showCreateModal = ref(false)
const showPasswordModal = ref(false)
const selectedRoomId = ref('')
const roomPassword = ref('')
const passwordError = ref('')

const newRoom = ref({
  name: '',
  description: '',
  password: '',
  isPrivate: false,
  maxParticipants: 20
})

// Fetch rooms on component mount
onMounted(() => {
  fetchRooms()
})

// Clean up listeners when component is unmounted
onUnmounted(() => {
  roomsStore.cleanupListeners()
})

// Fetch rooms from store
const fetchRooms = async () => {
  try {
    await roomsStore.fetchRooms()
  } catch (error) {
    console.error('Error fetching rooms:', error)
    toast.error('Failed to load rooms')
  }
}

// Create a new room
const createRoom = async () => {
  try {
    const roomData = {
      name: newRoom.value.name,
      description: newRoom.value.description,
      isPrivate: newRoom.value.isPrivate,
      password: newRoom.value.password,
      maxParticipants: newRoom.value.maxParticipants
    }
    
    const createdRoom = await roomsStore.createRoom(roomData)
    
    // Reset form and close modal
    newRoom.value = {
      name: '',
      description: '',
      password: '',
      isPrivate: false,
      maxParticipants: 20
    }
    showCreateModal.value = false
    
    // Navigate to the room
    router.push(`/rooms/${createdRoom.id}`)
    toast.success('Room created successfully!')
  } catch (error) {
    console.error('Error creating room:', error)
    toast.error('Failed to create room')
  }
}

// Join a room
const joinRoom = async (roomId: string) => {
  try {
    const room = roomsStore.getRoomById(roomId)
    
    if (!room) {
      toast.error('Room not found')
      return
    }
    
    // Check if password is required
    if (room.hasPassword) {
      selectedRoomId.value = roomId
      showPasswordModal.value = true
      return
    }
    
    // Join room without password
    await joinRoomWithPassword(roomId, '')
  } catch (error) {
    console.error('Error joining room:', error)
    toast.error('Failed to join room')
  }
}

// Submit password and join room
const submitPassword = async () => {
  try {
    passwordError.value = ''
    
    if (!selectedRoomId.value) {
      toast.error('No room selected')
      return
    }
    
    await joinRoomWithPassword(selectedRoomId.value, roomPassword.value)
  } catch (error) {
    console.error('Error joining room with password:', error)
    
    if (error instanceof Error && error.message === 'Incorrect password') {
      passwordError.value = 'Incorrect password. Please try again.'
    } else {
      toast.error('Failed to join room')
      showPasswordModal.value = false
    }
  }
}

// Join room with password
const joinRoomWithPassword = async (roomId: string, password: string) => {
  try {
    await roomsStore.joinRoom(roomId, password)
    
    // Reset password and close modal
    roomPassword.value = ''
    showPasswordModal.value = false
    
    // Navigate to the room
    router.push(`/rooms/${roomId}`)
    toast.success('Joined room successfully!')
  } catch (error) {
    console.error('Error joining room with password:', error)
    throw error
  }
}
// Computed properties for filtered rooms
const publicRooms = computed(() => roomsStore.publicRooms)
const activeRooms = computed(() => roomsStore.activeRooms)
const roomsByParticipants = computed(() => roomsStore.roomsByParticipants)

// Loading state
const isLoading = computed(() => roomsStore.loading)

// Close modals
const closeCreateModal = () => {
  showCreateModal.value = false
  newRoom.value = {
    name: '',
    description: '',
    password: '',
    isPrivate: false,
    maxParticipants: 20
  }
}

const closePasswordModal = () => {
  showPasswordModal.value = false
  roomPassword.value = ''
  passwordError.value = ''
  selectedRoomId.value = ''
}

const handleCreateRoom = async () => {
  try {
    const auth = getAuth()
    const user = auth.currentUser
    
    if (!user) {
      console.error('User not authenticated')
      return
    }
    
    // Validation des entrées
    if (!newRoom.value.name.trim()) {
      alert('Room name is required');
      return;
    }
    
    // Assainissement des entrées
    const sanitizedName = sanitizeInput(newRoom.value.name);
    const sanitizedDescription = sanitizeInput(newRoom.value.description);
    
    const roomData: Omit<Room, 'id'> = {
      name: sanitizedName,
      description: sanitizedDescription,
      hostId: user.uid,
      hostName: user.displayName || 'Anonymous',
      isActive: true,
      isPrivate: newRoom.value.isPrivate,
      hasPassword: !!newRoom.value.password,
      participants: 1, // Host is first participant
      createdAt: new Date()
    }
    
    // In a real app, we would add to Firestore
    // For now, just add to the local array
    const mockId = `room-${Date.now()}`
    const newRoomData: Room = {
      id: mockId,
      ...roomData
    }
    
    rooms.value.push(newRoomData)
    
    // Reset form and close modal
    newRoom.value = {
      name: '',
      description: '',
      password: '',
      isPrivate: false
    }
    showCreateModal.value = false
    
    // Navigate to the new room
    router.push(`/rooms/${mockId}`)
  } catch (error) {
    console.error('Error creating room:', error)
  }
}

// Theme is applied globally via App.vue

const navigateToRoom = (roomId: string) => {
  // Navigate to the room view
  router.push(`/rooms/${roomId}`)
}
</script>

<style scoped>
.rooms-container {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  color: var(--text-primary);
}

.hero-section {
  margin-bottom: 2rem;
  text-align: center;
}

.section-title {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
  color: var(--text-primary);
  position: relative;
  display: inline-block;
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 4px;
  background-color: var(--accent-primary);
  border-radius: 2px;
}

.section-subtitle {
  font-size: 1.1rem;
  color: var(--text-secondary);
  margin-top: 1.5rem;
}

.rooms-actions {
  margin-bottom: 2rem;
  display: flex;
  justify-content: flex-end;
}

.create-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background-color: var(--accent-primary);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: var(--border-radius);
  font-size: 1rem;
  cursor: pointer;
  transition: all var(--animation-speed) ease;
}

.create-button:hover {
  background-color: var(--accent-secondary);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(var(--accent-primary-rgb), 0.3);
}

.rooms-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
}

.room-card {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  position: relative;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: transform var(--animation-speed), box-shadow var(--animation-speed);
  border: 1px solid var(--border-color);
}

.room-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.2);
  border-color: var(--accent-primary);
}

.room-status {
  position: absolute;
  top: 1rem;
  right: 1rem;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  background-color: var(--surface-variant);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.status-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--text-secondary);
}

.room-status.active {
  background-color: rgba(0, 200, 83, 0.2);
  color: #00c853;
}

.room-status.active .status-dot {
  background-color: #00c853;
}

.room-card h3 {
  font-size: 1.5rem;
  margin-bottom: 1rem;
  color: var(--text-primary);
}

.room-host, .room-participants {
  font-size: 0.9rem;
  color: var(--text-secondary);
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.room-host svg, .room-participants svg {
  color: var(--accent-primary);
}

.room-description {
  margin: 1rem 0;
  color: var(--text-secondary);
  font-size: 1rem;
  line-height: 1.5;
}

.room-actions {
  margin-top: 1.5rem;
}

.join-button {
  width: 100%;
  background-color: var(--accent-primary);
  color: white;
  border: none;
  padding: 0.75rem 0;
  border-radius: var(--border-radius);
  font-size: 1rem;
  cursor: pointer;
  transition: all var(--animation-speed) ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.join-button:hover {
  background-color: var(--accent-secondary);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(var(--accent-primary-rgb), 0.3);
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
  padding: 2rem;
  width: 90%;
  max-width: 500px;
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
  font-size: 1.8rem;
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

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: var(--text-secondary);
  font-size: 1rem;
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

.input-container input, .input-container textarea {
  width: 100%;
  padding: 0.75rem 0.75rem 0.75rem 2.5rem;
  border-radius: var(--border-radius);
  border: 1px solid var(--border-color);
  background-color: var(--input-bg);
  color: var(--text-primary);
  font-size: 1rem;
  transition: all var(--animation-speed) ease;
}

.input-container input:focus, .input-container textarea:focus {
  outline: none;
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 2px rgba(var(--accent-primary-rgb), 0.2);
}

.checkbox-group {
  margin-top: 1rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: var(--text-secondary);
}

.checkbox-label input {
  margin-right: 0.5rem;
  width: auto;
}

.checkbox-text {
  font-size: 0.95rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
}

.cancel-button {
  background-color: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  padding: 0.75rem 1.5rem;
  border-radius: var(--border-radius);
  font-size: 1rem;
  cursor: pointer;
  transition: all var(--animation-speed) ease;
}

.cancel-button:hover {
  background-color: var(--surface-variant);
  color: var(--text-primary);
}

.submit-button {
  background-color: var(--accent-primary);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: var(--border-radius);
  font-size: 1rem;
  cursor: pointer;
  transition: all var(--animation-speed) ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.submit-button:hover {
  background-color: var(--accent-secondary);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(var(--accent-primary-rgb), 0.3);
}

@media (max-width: 768px) {
  .rooms-grid {
    grid-template-columns: 1fr;
  }
  
  .modal-content {
    width: 95%;
    padding: 1.5rem;
  }
  
  .section-title {
    font-size: 2rem;
  }
}
</style>