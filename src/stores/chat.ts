import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { 
  collection, 
  doc, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  onSnapshot,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import { useUserStore } from './user';

export interface ChatMessage {
  id: string;
  roomId: string;
  text: string;
  userId: string;
  userName: string;
  timestamp: Date;
}

export const useChatStore = defineStore('chat', () => {
  const messages = ref<ChatMessage[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const userStore = useUserStore();
  
  // Unsubscribe functions for Firestore listeners
  let unsubscribeMessages: (() => void) | null = null;

  // Subscribe to messages for a specific room
  const subscribeToRoomMessages = (roomId: string) => {
    // Unsubscribe from previous listener if exists
    if (unsubscribeMessages) {
      unsubscribeMessages();
    }

    loading.value = true;
    error.value = null;

    try {
      // Create query for messages in this room, ordered by timestamp
      const messagesRef = collection(db, 'rooms', roomId, 'messages');
      const messagesQuery = query(
        messagesRef,
        orderBy('timestamp', 'asc'),
        limit(100) // Limit to last 100 messages
      );

      // Subscribe to real-time updates
      unsubscribeMessages = onSnapshot(messagesQuery, (snapshot) => {
        const roomMessages: ChatMessage[] = [];
        
        snapshot.forEach((doc) => {
          const data = doc.data();
          roomMessages.push({
            id: doc.id,
            roomId,
            text: data.text,
            userId: data.userId,
            userName: data.userName,
            timestamp: data.timestamp?.toDate() || new Date()
          });
        });
        
        messages.value = roomMessages;
        loading.value = false;
      }, (err) => {
        console.error('Error getting messages:', err);
        error.value = 'Failed to load messages';
        loading.value = false;
      });
    } catch (err) {
      console.error('Error subscribing to messages:', err);
      error.value = 'Failed to subscribe to messages';
      loading.value = false;
    }
  };

  // Send a new message
  const sendMessage = async (roomId: string, text: string) => {
    if (!auth.currentUser) {
      error.value = 'You must be logged in to send messages';
      return;
    }

    try {
      const messagesRef = collection(db, 'rooms', roomId, 'messages');
      await addDoc(messagesRef, {
        text,
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || 'Anonymous',
        timestamp: serverTimestamp(),
        roomId
      });
    } catch (err) {
      console.error('Error sending message:', err);
      error.value = 'Failed to send message';
    }
  };

  // Cleanup listeners
  const cleanupListeners = () => {
    if (unsubscribeMessages) {
      unsubscribeMessages();
      unsubscribeMessages = null;
    }
  };

  // Get messages for a specific room
  const getMessagesForRoom = (roomId: string) => {
    return messages.value.filter(message => message.roomId === roomId);
  };

  return {
    messages,
    loading,
    error,
    getMessagesForRoom,
    subscribeToRoomMessages,
    sendMessage,
    cleanupListeners
  };
});