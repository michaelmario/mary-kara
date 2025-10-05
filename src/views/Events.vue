<template>
  <div class="events-container">
    <div class="hero-section">
      <h1 class="section-title">{{ $t('events') }}</h1>
      <p class="section-subtitle">{{ $t('findEvents') }}</p>
    </div>
    
    <div class="events-tabs">
      <button 
        :class="{ active: activeTab === 'upcoming' }" 
        @click="activeTab = 'upcoming'"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="16" y1="2" x2="16" y2="6"></line>
          <line x1="8" y1="2" x2="8" y2="6"></line>
          <line x1="3" y1="10" x2="21" y2="10"></line>
        </svg>
        {{ $t('upcomingEvents') }}
      </button>
      <button 
        :class="{ active: activeTab === 'myEvents' }" 
        @click="activeTab = 'myEvents'"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
        {{ $t('myEvents') }}
      </button>
    </div>
    
    <div class="events-list">
      <div v-for="event in filteredEvents" :key="event.id" class="event-card">
        <div class="event-date">
          <div class="month">{{ formatMonth(event.date) }}</div>
          <div class="day">{{ formatDay(event.date) }}</div>
        </div>
        
        <div class="event-details">
          <h3>{{ event.name }}</h3>
          <p class="event-time">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            {{ formatTime(event.date) }}
          </p>
          <p class="event-location">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
            {{ event.location }}
          </p>
          <p class="event-description">{{ event.description }}</p>
          
          <div class="event-deadline" v-if="event.submissionDeadline">
            <div class="deadline-indicator" :class="{ 'deadline-close': isDeadlineClose(event), 'deadline-passed': isDeadlinePassed(event) }">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              <span v-if="isDeadlinePassed(event)">Submission closed</span>
              <span v-else>Submission deadline: {{ formatDeadline(event.submissionDeadline) }}</span>
            </div>
          </div>
          
          <div class="event-participants">
            <span class="participant-count">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              {{ event.participants.length }} participants
            </span>
          </div>
          
          <div class="event-actions">
            <button 
              v-if="!hasSubmittedPlaylist(event.id)" 
              @click="submitPlaylist(event)" 
              class="submit-button"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                <polyline points="17 21 17 13 7 13 7 21"></polyline>
                <polyline points="7 3 7 8 15 8"></polyline>
              </svg>
              Submit Playlist
            </button>
            <button 
              v-else 
              @click="editSubmission(event)" 
              class="edit-button"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
              Edit Submission
            </button>
            <button 
              v-if="!isUserParticipating(event.id)" 
              @click="joinEvent(event.id)" 
              class="join-button"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="8.5" cy="7" r="4"></circle>
                <line x1="20" y1="8" x2="20" y2="14"></line>
                <line x1="23" y1="11" x2="17" y2="11"></line>
              </svg>
              Join Event
            </button>
            <button 
              v-else 
              @click="leaveEvent(event.id)" 
              class="leave-button"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="8.5" cy="7" r="4"></circle>
                <line x1="23" y1="11" x2="17" y2="11"></line>
              </svg>
              Leave Event
            </button>
            <button @click="viewEventDetails(event.id)" class="details-button">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              View Details
            </button>
          </div>
        </div>
      </div>
      
      <div v-if="filteredEvents.length === 0" class="no-events">
        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="16" y1="2" x2="16" y2="6"></line>
          <line x1="8" y1="2" x2="8" y2="6"></line>
          <line x1="3" y1="10" x2="21" y2="10"></line>
          <path d="M8 14h.01"></path>
          <path d="M12 14h.01"></path>
          <path d="M16 14h.01"></path>
          <path d="M8 18h.01"></path>
          <path d="M12 18h.01"></path>
          <path d="M16 18h.01"></path>
        </svg>
        <p v-if="activeTab === 'upcoming'">{{ $t('noUpcomingEvents') }}</p>
        <p v-else>{{ $t('noJoinedEvents') }}</p>
        <button class="create-event-button" @click="showCreateEventModal = true">{{ $t('createEvent') }}</button>
      </div>
      
    <!-- Create Event Modal -->
    <div v-if="showCreateEventModal" class="modal-overlay">
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ $t('createNewEvent') }}</h2>
          <button class="close-button" @click="showCreateEventModal = false">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <form @submit.prevent="handleCreateEvent" class="event-form">
          <div class="form-group">
            <label for="eventName">{{ $t('eventName') }}</label>
            <input 
              id="eventName" 
              v-model="newEvent.name" 
              type="text" 
              required
              :placeholder="$t('eventNamePlaceholder')"
            />
          </div>
          
          <div class="form-group">
            <label for="eventDate">{{ $t('eventDate') }}</label>
            <input 
              id="eventDate" 
              v-model="newEvent.date" 
              type="datetime-local" 
              required
            />
          </div>
          
          <div class="form-group">
            <label for="eventLocation">{{ $t('eventLocation') }}</label>
            <input 
              id="eventLocation" 
              v-model="newEvent.location" 
              type="text" 
              required
              :placeholder="$t('eventLocationPlaceholder')"
            />
          </div>
          
          <div class="form-group">
            <label for="eventDescription">{{ $t('eventDescription') }}</label>
            <textarea 
              id="eventDescription" 
              v-model="newEvent.description" 
              rows="4" 
              required
              :placeholder="$t('eventDescriptionPlaceholder')"
            ></textarea>
          </div>
          
          <div class="form-group">
            <label for="maxParticipants">{{ $t('maxParticipants') }}</label>
            <input 
              id="maxParticipants" 
              v-model.number="newEvent.maxParticipants" 
              type="number" 
              min="1"
              :placeholder="$t('maxParticipantsPlaceholder')"
            />
          </div>
          
          <div class="form-group">
            <label for="submissionDeadline">{{ $t('submissionDeadline') }}</label>
            <input 
              id="submissionDeadline" 
              v-model="newEvent.submissionDeadline" 
              type="datetime-local"
            />
          </div>
          
          <div class="form-actions">
            <button type="button" class="cancel-button" @click="showCreateEventModal = false">
              {{ $t('cancel') }}
            </button>
            <button type="submit" class="submit-button" :disabled="isCreatingEvent">
              <span v-if="isCreatingEvent">{{ $t('creating') }}...</span>
              <span v-else>{{ $t('createEvent') }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
    </div>
    
    <!-- Submit Playlist Modal -->
    <div v-if="showSubmitModal" class="modal-overlay">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Submit Playlist for {{ selectedEvent?.name }}</h2>
          <button class="close-button" @click="showSubmitModal = false">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        
        <div class="form-group">
          <label>Select Playlist</label>
          <div class="select-container">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 18V5l12-2v13"></path>
              <circle cx="6" cy="18" r="3"></circle>
              <circle cx="18" cy="16" r="3"></circle>
            </svg>
            <select v-model="selectedPlaylistId">
              <option value="">-- Select a playlist --</option>
              <option v-for="playlist in userPlaylists" :key="playlist.id" :value="playlist.id">
                {{ playlist.name }} ({{ playlist.songCount }} songs)
              </option>
            </select>
          </div>
        </div>
        
        <div class="form-group">
          <label>Special Requests (Optional)</label>
          <div class="input-container">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="21" y1="10" x2="3" y2="10"></line>
              <line x1="21" y1="6" x2="3" y2="6"></line>
              <line x1="21" y1="14" x2="3" y2="14"></line>
              <line x1="21" y1="18" x2="3" y2="18"></line>
            </svg>
            <textarea 
              v-model="specialRequests" 
              placeholder="Any special requests for the event host?"
              rows="3"
            ></textarea>
          </div>
        </div>
        
        <div class="modal-actions">
          <button type="button" class="cancel-button" @click="showSubmitModal = false">
            Cancel
          </button>
          <button 
            @click="confirmSubmitPlaylist" 
            class="submit-button" 
            :disabled="!selectedPlaylistId"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
              <polyline points="17 21 17 13 7 13 7 21"></polyline>
              <polyline points="7 3 7 8 15 8"></polyline>
            </svg>
            Submit Playlist
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getAuth } from 'firebase/auth'
// Theme is applied globally
import { useEventsStore } from '../stores/events'
import { useUserStore } from '../stores/user'
import { usePlaylistsStore } from '../stores/playlists'

const eventsStore = useEventsStore()
const userStore = useUserStore()
const playlistsStore = usePlaylistsStore()
const auth = getAuth()

interface Event {
  id: string;
  name: string;
  date: Date;
  location: string;
  description: string;
  hostId: string;
  maxParticipants?: number;
  currentParticipants: number;
}

interface Playlist {
  id: string;
  name: string;
  songCount: number;
}

interface PlaylistSubmission {
  eventId: string;
  playlistId: string;
  userId: string;
  specialRequests?: string;
  submittedAt: Date;
}

const router = useRouter()
const activeTab = ref('upcoming')
const events = ref<Event[]>([])
const userPlaylists = ref<Playlist[]>([])
const userSubmissions = ref<PlaylistSubmission[]>([])
const showSubmitModal = ref(false)
const showCreateEventModal = ref(false)
const isCreatingEvent = ref(false)
const selectedEvent = ref<Event | null>(null)
const selectedPlaylistId = ref('')
const specialRequests = ref('')

// Nouvel événement
const newEvent = ref({
  name: '',
  date: '',
  location: '',
  description: '',
  maxParticipants: 20,
  submissionDeadline: '',
  hostId: ''
})

// Mock data for initial development
const mockEvents: Event[] = [
  {
    id: '1',
    name: 'Friday Night Karaoke',
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    location: 'Melody Bar, Downtown',
    description: 'Join us for a night of singing and fun! All genres welcome.',
    hostId: 'host123',
    maxParticipants: 20,
    currentParticipants: 8
  },
  {
    id: '2',
    name: 'Retro Karaoke Night',
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    location: 'Vintage Lounge, Uptown',
    description: '80s and 90s hits only! Dress up in your favorite retro outfit.',
    hostId: 'host456',
    maxParticipants: 15,
    currentParticipants: 12
  },
  {
    id: '3',
    name: 'Open Mic Karaoke',
    date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
    location: 'Community Center',
    description: 'Family-friendly karaoke event. All ages welcome!',
    hostId: 'host789',
    currentParticipants: 5
  }
]

const mockPlaylists: Playlist[] = [
  { id: '1', name: 'Party Hits', songCount: 15 },
  { id: '2', name: 'Classics', songCount: 20 },
  { id: '3', name: 'Chill Vibes', songCount: 12 }
]

const mockSubmissions: PlaylistSubmission[] = [
  {
    eventId: '2',
    playlistId: '1',
    userId: 'user123',
    specialRequests: 'I prefer to sing in the second half of the event',
    submittedAt: new Date()
  }
]

onMounted(() => {
  // In a real app, we would fetch from Firestore
  // For now, use mock data
  events.value = mockEvents
  userPlaylists.value = mockPlaylists
  userSubmissions.value = mockSubmissions
})

// Theme is applied globally via App.vue

const filteredEvents = computed(() => {
  if (activeTab.value === 'upcoming') {
    return events.value.filter(event => event.date > new Date())
  } else {
    // My events - events where the user has joined or submitted a playlist
    const userId = auth.currentUser?.uid || '';
    return eventsStore.getUserEvents(userId);
  }
})

const formatMonth = (date: Date): string => {
  return date.toLocaleString('default', { month: 'short' })
}

const formatDay = (date: Date): string => {
  return date.getDate().toString()
}

const formatTime = (date: Date): string => {
  return date.toLocaleString('default', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true
  })
}

const formatDeadline = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('default', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

const isDeadlinePassed = (event: any): boolean => {
  return eventsStore.isSubmissionClosed(event);
}

const isDeadlineClose = (event: any): boolean => {
  const deadline = new Date(event.submissionDeadline);
  const now = new Date();
  const diffTime = deadline.getTime() - now.getTime();
  const diffDays = diffTime / (1000 * 3600 * 24);
  
  // Return true if deadline is within 48 hours
  return diffDays > 0 && diffDays < 2;
}

const hasSubmittedPlaylist = (eventId: string): boolean => {
  return userSubmissions.value.some(sub => sub.eventId === eventId)
}

const isUserParticipating = (eventId: string): boolean => {
  const userId = auth.currentUser?.uid || '';
  return eventsStore.isUserRegistered(eventId, userId);
}

const joinEvent = async (eventId: string) => {
  try {
    const userId = auth.currentUser?.uid;
    if (!userId) {
      alert('You must be logged in to join an event');
      return;
    }
    
    await eventsStore.registerForEvent(eventId, userId);
    alert('You have successfully joined the event!');
    
    // Rafraîchir les événements après l'inscription
    await eventsStore.fetchEvents();
  } catch (error) {
    console.error('Error joining event:', error);
    alert('Failed to join event. Please try again.');
  }
}

const leaveEvent = async (eventId: string) => {
  try {
    const userId = auth.currentUser?.uid;
    if (!userId) return;
    
    await eventsStore.cancelRegistration(eventId, userId);
    alert('You have left the event');
    
    // Rafraîchir les événements après l'annulation
    await eventsStore.fetchEvents();
  } catch (error) {
    console.error('Error leaving event:', error);
    alert('Failed to leave event. Please try again.');
  }
}

const submitPlaylist = (event: Event) => {
  selectedEvent.value = event
  selectedPlaylistId.value = ''
  specialRequests.value = ''
  showSubmitModal.value = true
}

const editSubmission = (event: Event) => {
  selectedEvent.value = event
  const submission = userSubmissions.value.find(sub => sub.eventId === event.id)
  
  if (submission) {
    selectedPlaylistId.value = submission.playlistId
    specialRequests.value = submission.specialRequests || ''
    showSubmitModal.value = true
  }
}

const confirmSubmitPlaylist = () => {
  if (!selectedEvent.value || !selectedPlaylistId.value) return
  
  const auth = getAuth()
  const user = auth.currentUser
  
  if (!user) {
    console.error('User not authenticated')
    return
  }
  
  const existingSubmissionIndex = userSubmissions.value.findIndex(
    sub => sub.eventId === selectedEvent.value?.id
  )
}

const handleCreateEvent = async () => {
  try {
    isCreatingEvent.value = true
    
    const auth = getAuth()
    const user = auth.currentUser
    
    if (!user) {
      alert('You must be logged in to create an event')
      isCreatingEvent.value = false
      return
    }
    
    // Formatage de la date
    const eventDate = new Date(newEvent.value.date)
    const submissionDeadline = newEvent.value.submissionDeadline 
      ? new Date(newEvent.value.submissionDeadline) 
      : null
    
    // Création de l'événement
    const eventData = {
      name: newEvent.value.name,
      date: eventDate,
      location: newEvent.value.location,
      description: newEvent.value.description,
      hostId: user.uid,
      maxParticipants: newEvent.value.maxParticipants || null,
      submissionDeadline: submissionDeadline,
      currentParticipants: 0,
      createdAt: new Date()
    }
    
    // Appel au store pour créer l'événement
    await eventsStore.createEvent(eventData)
    
    // Réinitialisation du formulaire
    newEvent.value = {
      name: '',
      date: '',
      location: '',
      description: '',
      maxParticipants: 20,
      submissionDeadline: '',
      hostId: ''
    }
    
    // Fermeture du modal
    showCreateEventModal.value = false
    
    // Notification de succès
    alert('Event created successfully!')
    
    // Rafraîchissement des événements
    await eventsStore.fetchEvents()
  } catch (error) {
    console.error('Error creating event:', error)
    alert('Failed to create event. Please try again.')
  } finally {
    isCreatingEvent.value = false
  }
}

const newSubmission: PlaylistSubmission = {
  eventId: selectedEvent.value.id,
  playlistId: selectedPlaylistId.value,
  userId: user.uid,
  specialRequests: specialRequests.value || undefined,
  submittedAt: new Date()
}

if (existingSubmissionIndex >= 0) {
  // Update existing submission
  userSubmissions.value[existingSubmissionIndex] = newSubmission
} else {
  // Add new submission
  userSubmissions.value.push(newSubmission)
}

showSubmitModal.value = false
</script>

<style scoped>
.events-container {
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

.events-tabs {
  display: flex;
  margin-bottom: 2rem;
  border-bottom: 1px solid var(--border-color);
}

.events-tabs button {
  background: none;
  border: none;
  color: var(--text-secondary);
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  cursor: pointer;
  position: relative;
  transition: all var(--animation-speed) ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.events-tabs button svg {
  color: var(--text-secondary);
}

.events-tabs button:hover {
  color: var(--text-primary);
}

.events-tabs button:hover svg {
  color: var(--accent-primary);
}

.events-tabs button.active {
  color: var(--accent-primary);
}

.events-tabs button.active svg {
  color: var(--accent-primary);
}

.events-tabs button.active::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  width: 100%;
  height: 3px;
  background-color: var(--accent-primary);
}

.events-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.event-card {
  display: flex;
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  overflow: hidden;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: all var(--animation-speed) ease;
  border: 1px solid var(--border-color);
}

.event-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.2);
  border-color: var(--accent-primary);
}

.event-date {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: var(--accent-primary);
  color: white;
  padding: 1.5rem;
  min-width: 100px;
  text-align: center;
}

.event-date .month {
  font-size: 1rem;
  text-transform: uppercase;
  font-weight: 500;
}

.event-date .day {
  font-size: 2rem;
  font-weight: 700;
}

.event-details {
  padding: 1.5rem;
  flex-grow: 1;
}

.event-details h3 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
  color: var(--text-primary);
}

.event-time, .event-location {
  font-size: 0.9rem;
  color: var(--text-secondary);
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.event-time svg, .event-location svg {
  color: var(--accent-primary);
}

.event-description {
  margin: 1rem 0;
  color: var(--text-secondary);
  font-size: 1rem;
  line-height: 1.5;
}

.event-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
}

.submit-button, .edit-button, .details-button {
  padding: 0.5rem 1rem;
  border-radius: var(--border-radius);
  font-size: 0.9rem;
  cursor: pointer;
  transition: all var(--animation-speed) ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.submit-button {
  background-color: var(--accent-primary);
  color: white;
  border: none;
}

.submit-button:hover {
  background-color: var(--accent-secondary);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(var(--accent-primary-rgb), 0.3);
}

.edit-button {
  background-color: var(--warning-color);
  color: white;
  border: none;
}

.edit-button:hover {
  background-color: var(--warning-color-hover);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(var(--warning-color-rgb), 0.3);
}

.details-button {
  background-color: transparent;
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
}

.details-button:hover {
  background-color: var(--surface-variant);
  color: var(--text-primary);
  transform: translateY(-2px);
}

.join-button {
  background-color: #10b981;
  color: white;
  border: none;
}

.join-button:hover {
  background-color: #059669;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.leave-button {
  background-color: #ef4444;
  color: white;
  border: none;
}

.leave-button:hover {
  background-color: #dc2626;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}

.event-deadline {
  margin: 10px 0;
}

.deadline-indicator {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 4px;
  background-color: var(--surface-variant);
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.deadline-close {
  background-color: #fef3c7;
  color: #92400e;
}

.deadline-passed {
  background-color: #fee2e2;
  color: #b91c1c;
}

.event-participants {
  margin: 10px 0;
}

.participant-count {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.no-events {
  text-align: center;
  padding: 3rem;
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  color: var(--text-secondary);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  border: 1px solid var(--border-color);
}

.no-events svg {
  color: var(--text-secondary);
  opacity: 0.5;
}

.event-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 500;
  color: var(--text-primary);
}

.form-group input, .form-group textarea {
  padding: 0.75rem;
  border-radius: var(--border-radius);
  border: 1px solid var(--border-color);
  background-color: var(--input-bg);
  color: var(--text-primary);
  font-size: 1rem;
  transition: all var(--animation-speed) ease;
}

.form-group input:focus, .form-group textarea:focus {
  border-color: var(--accent-primary);
  outline: none;
  box-shadow: 0 0 0 2px rgba(var(--accent-primary-rgb), 0.2);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
}

.cancel-button {
  padding: 0.75rem 1.5rem;
  border-radius: var(--border-radius);
  background-color: transparent;
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
  font-size: 1rem;
  cursor: pointer;
  transition: all var(--animation-speed) ease;
}

.cancel-button:hover {
  background-color: var(--surface-variant);
  color: var(--text-primary);
}

.create-event-button {
  background-color: var(--accent-primary);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: var(--border-radius);
  font-size: 1rem;
  cursor: pointer;
  transition: all var(--animation-speed) ease;
  margin-top: 1rem;
}

.create-event-button:hover {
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

.select-container, .input-container {
  position: relative;
  display: flex;
  align-items: center;
}

.select-container svg, .input-container svg {
  position: absolute;
  left: 12px;
  color: var(--text-secondary);
}

.select-container select, .input-container textarea {
  width: 100%;
  padding: 0.75rem 0.75rem 0.75rem 2.5rem;
  border-radius: var(--border-radius);
  border: 1px solid var(--border-color);
  background-color: var(--input-bg);
  color: var(--text-primary);
  font-size: 1rem;
  transition: all var(--animation-speed) ease;
}

.select-container select:focus, .input-container textarea:focus {
  outline: none;
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 2px rgba(var(--accent-primary-rgb), 0.2);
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

.submit-button:disabled {
  background-color: var(--surface-variant);
  color: var(--text-disabled);
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

@media (max-width: 768px) {
  .event-card {
    flex-direction: column;
  }
  
  .event-date {
    padding: 1rem;
    flex-direction: row;
    gap: 0.5rem;
    min-width: auto;
  }
  
  .event-date .month, .event-date .day {
    font-size: 1rem;
  }
  
  .event-actions {
    flex-wrap: wrap;
  }
  
  .submit-button, .edit-button, .details-button {
    flex: 1;
    justify-content: center;
    padding: 0.75rem 0;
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