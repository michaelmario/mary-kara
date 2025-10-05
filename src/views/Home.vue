<template>
  <div class="home-container">
    <section class="hero-section">
      <h1>Welcome to <span class="accent-text">Mary-Kara</span></h1>
      <p class="subtitle">Your ultimate karaoke companion</p>
    </section>
    
    <div class="dashboard-grid">
      <div class="dashboard-card" @click="router.push('/library')">
        <div class="card-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>
        </div>
        <h2>Song Library</h2>
        <p>Browse and search for your favorite songs</p>
      </div>
      
      <div class="dashboard-card" @click="router.push('/playlists')">
        <div class="card-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
        </div>
        <h2>My Playlists</h2>
        <p>Create and manage your karaoke playlists</p>
      </div>
      
      <div class="dashboard-card" @click="router.push('/events')">
        <div class="card-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
        </div>
        <h2>Events</h2>
        <p>Join karaoke events and submit your playlist</p>
      </div>
      
      <div class="dashboard-card" @click="router.push('/rooms')">
        <div class="card-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
        </div>
        <h2>Rooms</h2>
        <p>Create or join a karaoke room</p>
      </div>
    </div>
    
    <!-- Featured Content Section -->
    <section class="featured-content">
      <h2 class="section-title">Featured Content</h2>
      
      <div class="featured-grid">
        <div class="featured-card">
          <div class="featured-image">
            <img src="https://via.placeholder.com/400x200" alt="Visualizer Demo" />
          </div>
          <div class="featured-info">
            <h3>Audio Visualizer</h3>
            <p>Experience your music with stunning visual effects</p>
            <button class="btn-primary" @click="router.push('/visualizer')">Try Now</button>
          </div>
        </div>
        
        <div class="featured-card">
          <div class="featured-image">
            <img src="https://via.placeholder.com/400x200" alt="Karaoke Rooms" />
          </div>
          <div class="featured-info">
            <h3>Live Karaoke Rooms</h3>
            <p>Join rooms with real-time chat and synchronized playback</p>
            <button class="btn-primary" @click="router.push('/rooms')">Join Now</button>
          </div>
        </div>
        
        <div class="featured-card">
          <div class="featured-image">
            <img src="https://via.placeholder.com/400x200" alt="Song of the Week" />
          </div>
          <div class="featured-info">
            <h3>Song of the Week</h3>
            <p>{{ featuredSong.title }} - {{ featuredSong.artist }}</p>
            <button class="btn-primary" @click="playSong(featuredSong.id)">Play Now</button>
          </div>
        </div>
      </div>
    </section>

    <div v-if="upcomingEvents.length > 0" class="upcoming-events">
      <h2 class="section-title">Upcoming Events</h2>
      <div class="event-list">
        <div v-for="event in upcomingEvents" :key="event.id" class="event-card">
          <div class="event-header">
            <h3>{{ event.name }}</h3>
            <span class="event-badge">Upcoming</span>
          </div>
          <p class="event-date">{{ formatDate(event.date) }}</p>
          <p class="event-description">{{ event.description }}</p>
          <button class="btn-primary" @click="router.push(`/events/${event.id}`)">View Details</button>
        </div>
      </div>
    </div>
    
    <div v-else class="no-events">
      <p>No upcoming events. Check back later or create your own!</p>
      <button class="btn-primary" @click="router.push('/events/create')">Create Event</button>
    </div>
    
    <!-- Online Users Section -->
    <div class="online-users-section">
      <OnlineUsers />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getFirestore, collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore'
import OnlineUsers from '../components/OnlineUsers.vue'

interface Event {
  id: string;
  name: string;
  date: Date;
  description: string;
}

const router = useRouter()
const upcomingEvents = ref<Event[]>([])

// Featured song of the week
const featuredSong = ref({
  id: 'song123',
  title: 'Bohemian Rhapsody',
  artist: 'Queen',
  coverUrl: 'https://via.placeholder.com/400x200'
})

// Function to play the featured song
const playSong = (songId: string) => {
  console.log(`Playing song with ID: ${songId}`)
  // In a real app, this would trigger the media player
  router.push('/visualizer')
}

onMounted(async () => {
  try {
    const db = getFirestore()
    const now = new Date()
    
    const eventsQuery = query(
      collection(db, 'events'),
      where('date', '>', now),
      orderBy('date'),
      limit(3)
    )
    
    const querySnapshot = await getDocs(eventsQuery)
    const events: Event[] = []
    
    querySnapshot.forEach((doc) => {
      const data = doc.data()
      events.push({
        id: doc.id,
        name: data.name,
        date: data.date.toDate(),
        description: data.description
      })
    })
    
    upcomingEvents.value = events
  } catch (error) {
    console.error('Error fetching upcoming events:', error)
  }
})

const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric'
  }).format(date)
}
</script>

<style scoped>
.home-container {
  width: 100%;
  padding: 0;
}

.online-users-section {
  margin-top: 2rem;
  max-width: 300px;
}

.hero-section {
  text-align: center;
  padding: 3rem 1rem;
  margin-bottom: 2rem;
  background: var(--card-bg);
  border-radius: var(--border-radius);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

h1 {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
  color: var(--text);
}

.accent-text {
  background: var(--accent-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.subtitle {
  font-size: 1.25rem;
  color: var(--text-secondary);
  max-width: 600px;
  margin: 0 auto;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.dashboard-card {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 2rem;
  cursor: pointer;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.dashboard-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  border-color: var(--accent);
}

.card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  background: var(--accent-soft);
  border-radius: 50%;
  margin-bottom: 1.5rem;
  color: var(--accent);
}

.dashboard-card h2 {
  color: var(--text);
  margin-bottom: 0.75rem;
  font-size: 1.25rem;
}

.dashboard-card p {
  color: var(--text-secondary);
  font-size: 0.95rem;
}

.section-title {
  font-size: 1.75rem;
  margin-bottom: 1.5rem;
  color: var(--text);
  position: relative;
  padding-bottom: 0.5rem;
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 60px;
  height: 3px;
  background: var(--accent-gradient);
  border-radius: 3px;
}

.upcoming-events {
  margin-top: 3rem;
}

.event-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
}

.event-card {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  border: 1px solid var(--border);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.event-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.event-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.event-card h3 {
  color: var(--text);
  margin: 0;
  font-size: 1.25rem;
}

.event-badge {
  background: var(--accent-soft);
  color: var(--accent);
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
}

.event-date {
  color: var(--accent);
  font-weight: 500;
  margin-bottom: 1rem;
  font-size: 0.9rem;
}

.event-description {
  color: var(--text-secondary);
  margin-bottom: 1.5rem;
  line-height: 1.5;
}

.btn-primary {
  background-color: var(--accent);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: var(--border-radius);
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 600;
}

.btn-primary:hover {
  background-color: var(--accent-hover);
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.no-events {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 2rem;
  text-align: center;
  border: 1px dashed var(--border);
  margin-top: 2rem;
}

.no-events p {
  color: var(--text-secondary);
  margin-bottom: 1.5rem;
}

.featured-content {
  margin: 2rem 0;
}

.featured-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-top: 1.5rem;
}

.featured-card {
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.featured-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
}

.featured-image {
  width: 100%;
  height: 200px;
  overflow: hidden;
}

.featured-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.featured-card:hover .featured-image img {
  transform: scale(1.05);
}

.featured-info {
  padding: 1.5rem;
}

.featured-info h3 {
  margin-top: 0;
  margin-bottom: 0.5rem;
  color: var(--text);
}

.featured-info p {
  margin-bottom: 1rem;
  color: var(--text-secondary);
}

/* Responsive styles */
@media (max-width: 768px) {
  .hero-section {
    padding: 2rem 1rem;
  }
  
  h1 {
    font-size: 2rem;
  }
  
  .subtitle {
    font-size: 1rem;
  }
  
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
  
  .event-list {
    grid-template-columns: 1fr;
  }
}
</style>