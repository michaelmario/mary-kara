<template>
  <div class="chat-container">
    <div class="chat-header">
      <h3>Room Chat</h3>
      <div class="chat-actions">
        <button class="minimize-button" @click="$emit('toggle-chat')">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="18 15 12 9 6 15"></polyline>
          </svg>
        </button>
      </div>
    </div>
    
    <div class="chat-messages" ref="messagesContainer">
      <div v-for="(message, index) in messages" :key="index" class="message" :class="{ 'own-message': message.userId === currentUserId }">
        <div class="message-avatar" :style="{ backgroundColor: getUserColor(message.userId) }">
          {{ getInitials(message.userName) }}
        </div>
        <div class="message-content">
          <div class="message-header">
            <span class="message-user">{{ message.userName }}</span>
            <span class="message-time">{{ formatTime(message.timestamp) }}</span>
          </div>
          <p class="message-text">{{ message.text }}</p>
        </div>
      </div>
      
      <div v-if="messages.length === 0" class="empty-chat">
        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
        <p>No messages yet. Start the conversation!</p>
      </div>
    </div>
    
    <div class="chat-input">
      <input 
        type="text" 
        v-model="newMessage" 
        placeholder="Type a message..." 
        @keyup.enter="sendMessage"
      />
      <button class="send-button" @click="sendMessage" :disabled="!newMessage.trim()">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="22" y1="2" x2="11" y2="13"></line>
          <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, nextTick, computed } from 'vue';
import { useChatStore } from '../../stores/chat';

const props = defineProps({
  roomId: {
    type: String,
    required: true
  },
  currentUserId: {
    type: String,
    required: true
  },
  currentUserName: {
    type: String,
    required: true
  }
});

const emit = defineEmits(['toggle-chat', 'message-sent']);

const chatStore = useChatStore();
const messages = computed(() => chatStore.getMessagesForRoom(props.roomId));
const newMessage = ref('');
const messagesContainer = ref<HTMLElement | null>(null);

onMounted(() => {
  // Subscribe to room messages
  chatStore.subscribeToRoomMessages(props.roomId);
  
  // Scroll to bottom of messages
  scrollToBottom();
});

// Cleanup when component is unmounted
onUnmounted(() => {
  chatStore.cleanupListeners();
});

// Watch for new messages and scroll to bottom
watch(() => messages.value.length, (newLength, oldLength) => {
  nextTick(() => {
    scrollToBottom();
    
    // Notification pour les nouveaux messages
    if (newLength > oldLength && oldLength > 0) {
      const lastMessage = messages.value[messages.value.length - 1];
      // Ne pas notifier pour ses propres messages
      if (lastMessage.userId !== props.currentUserId) {
        showNotification(lastMessage);
      }
    }
  });
});

// Fonction pour afficher une notification
const showNotification = (message) => {
  // Vérifier si les notifications sont supportées
  if ('Notification' in window) {
    // Vérifier si l'autorisation a déjà été accordée
    if (Notification.permission === 'granted') {
      createNotification(message);
    } else if (Notification.permission !== 'denied') {
      // Demander l'autorisation
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          createNotification(message);
        }
      });
    }
  }
};

// Créer et afficher la notification
const createNotification = (message) => {
  const notification = new Notification('Nouveau message', {
    body: `${message.userName}: ${message.text}`,
    icon: '/vite.svg'
  });
  
  // Fermer la notification après 5 secondes
  setTimeout(() => {
    notification.close();
  }, 5000);
  
  // Ajouter un son de notification
  const audio = new Audio();
  audio.src = 'data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU...';
  audio.volume = 0.5;
  audio.play().catch(e => console.log('Erreur de lecture audio:', e));
};

const scrollToBottom = () => {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
  }
};

const sendMessage = async () => {
  if (!newMessage.value.trim()) return;
  
  // Send message using the chat store
  await chatStore.sendMessage(props.roomId, newMessage.value.trim());
  
  // Clear input after sending
  newMessage.value = '';
  
  // Emit event for parent component
  emit('message-sent');
};

const formatTime = (date: Date) => {
  return new Intl.DateTimeFormat('default', {
    hour: 'numeric',
    minute: 'numeric'
  }).format(date);
};

const getInitials = (name: string) => {
  return name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

// Generate consistent colors for users
const getUserColor = (userId: string) => {
  // Simple hash function to generate a color
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  // Convert to hex color
  let color = '#';
  for (let i = 0; i < 3; i++) {
    const value = (hash >> (i * 8)) & 0xFF;
    color += ('00' + value.toString(16)).substr(-2);
  }
  
  return color;
};
</script>

<style scoped>
.chat-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  border: 1px solid var(--border-color);
  overflow: hidden;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background-color: var(--surface-variant);
  border-bottom: 1px solid var(--border-color);
}

.chat-header h3 {
  margin: 0;
  font-size: 1.1rem;
  color: var(--text-primary);
}

.chat-actions {
  display: flex;
  gap: 0.5rem;
}

.minimize-button {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 0.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all var(--animation-speed) ease;
}

.minimize-button:hover {
  background-color: var(--surface);
  color: var(--text-primary);
}

.chat-messages {
  flex: 1;
  padding: 1rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.message {
  display: flex;
  gap: 0.75rem;
  max-width: 85%;
}

.own-message {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.message-avatar {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 0.9rem;
  flex-shrink: 0;
}

.message-content {
  background-color: var(--surface);
  padding: 0.75rem;
  border-radius: var(--border-radius);
  position: relative;
}

.own-message .message-content {
  background-color: var(--accent-primary);
  color: white;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.25rem;
  font-size: 0.8rem;
}

.message-user {
  font-weight: bold;
  color: var(--text-primary);
}

.own-message .message-user {
  color: white;
}

.message-time {
  color: var(--text-secondary);
  font-size: 0.7rem;
}

.own-message .message-time {
  color: rgba(255, 255, 255, 0.8);
}

.message-text {
  margin: 0;
  word-break: break-word;
  color: var(--text-primary);
  line-height: 1.4;
}

.own-message .message-text {
  color: white;
}

.empty-chat {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-secondary);
  gap: 1rem;
  text-align: center;
  padding: 2rem;
}

.chat-input {
  display: flex;
  padding: 1rem;
  background-color: var(--surface-variant);
  border-top: 1px solid var(--border-color);
}

.chat-input input {
  flex: 1;
  padding: 0.75rem 1rem;
  border-radius: var(--border-radius) 0 0 var(--border-radius);
  border: 1px solid var(--border-color);
  background-color: var(--input-bg);
  color: var(--text-primary);
  font-size: 1rem;
  outline: none;
}

.chat-input input:focus {
  border-color: var(--accent-primary);
}

.send-button {
  background-color: var(--accent-primary);
  color: white;
  border: none;
  border-radius: 0 var(--border-radius) var(--border-radius) 0;
  padding: 0 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--animation-speed) ease;
}

.send-button:hover:not(:disabled) {
  background-color: var(--accent-secondary);
}

.send-button:disabled {
  background-color: var(--surface);
  color: var(--text-secondary);
  cursor: not-allowed;
}
</style>