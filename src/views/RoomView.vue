<template>
  <div class="room-view" v-if="room">
    <div class="room-header">
      <div class="room-info">
        <h1>{{ room.name }}</h1>
        <div class="room-meta">
          <span class="host">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            Host: {{ room.host }}
          </span>
          <span class="participants">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
            {{ room.participants }} participants
          </span>
        </div>
      </div>
      <div class="room-actions">
        <button class="action-button" @click="toggleChat">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
          Chat
        </button>
        <button class="action-button leave-button" @click="leaveRoom">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
          Leave Room
        </button>
      </div>
    </div>
    
    <div class="room-content">
      <div class="main-area">
        <div class="media-player-container">
          <MediaPlayer />
        </div>
        
        <div class="room-description">
          <h2>About this room</h2>
          <p>{{ room.description }}</p>
        </div>
        
        <div class="queue-container">
          <RoomQueue :roomId="roomId" />
        </div>
      </div>
      
      <div class="chat-panel" :class="{ 'chat-visible': showChat }">
        <RoomChat 
          :roomId="roomId" 
          :currentUserId="currentUser.id" 
          :currentUserName="currentUser.name"
          @toggle-chat="toggleChat"
          @message-sent="handleMessageSent"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useRoomsStore } from '../stores/rooms';
// @ts-ignore - MediaPlayer component exists but TypeScript can't find type definitions
import MediaPlayer from '../components/player/MediaPlayer.vue';
import RoomChat from '../components/room/RoomChat.vue';
import RoomQueue from '../components/room/RoomQueue.vue';

const route = useRoute();
const router = useRouter();
const roomsStore = useRoomsStore();
const roomId = computed(() => route.params.id as string);

// Get room data
const room = computed(() => {
  const foundRoom = roomsStore.getRoomById(roomId.value);
  if (!foundRoom) {
    // If room not found, we'll redirect in onMounted
    return null;
  }
  return foundRoom;
});

// Mock data for current user - in a real app, this would come from auth
const currentUser = {
  id: 'user456',
  name: 'Jane Smith'
};

const showChat = ref(false);

onMounted(() => {
  if (!room.value) {
    router.push('/rooms');
  }
});

onBeforeUnmount(() => {
  // In a real app, we would clean up listeners
  // For now, just decrement participant count
  if (room.value && room.value.participants > 0) {
    room.value.participants -= 1;
  }
});

const toggleChat = () => {
  showChat.value = !showChat.value;
};

const handleMessageSent = (message: string) => {
  console.log('Message sent:', message);
  // In a real app, we would update Firestore
};

const leaveRoom = () => {
  if (roomId.value) {
    // @ts-ignore - Fixing type mismatch between string and null|undefined
    roomsStore.leaveRoom(roomId.value);
  }
  router.push('/rooms');
};
</script>

<style scoped>
.room-view {
  height: 100%;
  display: flex;
  flex-direction: column;
  color: var(--text-primary);
}

.room-header {
  padding: 1.5rem 2rem;
  background-color: var(--surface);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.room-info h1 {
  margin: 0 0 0.5rem 0;
  font-size: 1.8rem;
  color: var(--text-primary);
}

.room-meta {
  display: flex;
  gap: 1.5rem;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.host, .participants {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.room-actions {
  display: flex;
  gap: 1rem;
}

.action-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1.2rem;
  border-radius: var(--border-radius);
  font-size: 0.9rem;
  cursor: pointer;
  transition: all var(--animation-speed) ease;
  background-color: var(--surface-variant);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

.action-button:hover {
  background-color: var(--surface-highlight);
}

.leave-button {
  background-color: rgba(255, 59, 48, 0.1);
  color: #ff3b30;
  border-color: rgba(255, 59, 48, 0.2);
}

.leave-button:hover {
  background-color: rgba(255, 59, 48, 0.2);
}

.room-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.main-area {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
}

.media-player-container {
  margin-bottom: 2rem;
}

.room-description {
  background-color: var(--card-bg);
  padding: 1.5rem;
  border-radius: var(--border-radius);
  border: 1px solid var(--border-color);
}

.room-description h2 {
  margin-top: 0;
  margin-bottom: 1rem;
  font-size: 1.3rem;
  color: var(--text-primary);
}

.room-description p {
  margin: 0;
  line-height: 1.6;
  color: var(--text-secondary);
}

.queue-container {
  margin-top: 2rem;
}

.chat-panel {
  width: 0;
  transition: width var(--animation-speed) ease;
  overflow: hidden;
  border-left: 0;
}

.chat-visible {
  width: 350px;
  border-left: 1px solid var(--border-color);
}

@media (max-width: 768px) {
  .room-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .room-actions {
    width: 100%;
  }
  
  .action-button {
    flex: 1;
    justify-content: center;
  }
  
  .room-content {
    flex-direction: column;
  }
  
  .chat-panel {
    width: 100%;
    height: 0;
    border-left: 0;
    border-top: 1px solid var(--border-color);
  }
  
  .chat-visible {
    width: 100%;
    height: 350px;
  }
}
</style>