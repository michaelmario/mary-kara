import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  Timestamp,
  serverTimestamp,
  onSnapshot,
  setDoc,
  increment
} from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import { useUserStore } from './user';
import { getAuth } from 'firebase/auth';

export interface RoomParticipant {
  userId: string;
  displayName: string;
  joinedAt: Date;
  isHost: boolean;
}

export interface QueueItem {
  id: string;
  songId: string;
  title: string;
  artist: string;
  addedBy: string;
  addedByName: string;
  addedAt: Date;
  status: 'pending' | 'current' | 'completed' | 'skipped';
  votes?: number;
  votedBy?: string[];
}

export interface ChatMessage {
  id: string;
  text: string;
  userId: string;
  userName: string;
  timestamp: Date;
}

export interface Room {
  id: string;
  name: string;
  description: string;
  hostId: string;
  hostName: string;
  participantCount: number;
  status: 'active' | 'inactive' | 'closed';
  isPrivate: boolean;
  hasPassword: boolean;
  password?: string;
  createdAt: Date;
  updatedAt?: Date;
  maxParticipants?: number;
  currentSong?: string;
  participants?: RoomParticipant[];
  queue?: QueueItem[];
  messages?: ChatMessage[];
}

export const useRoomsStore = defineStore('rooms', () => {
  const userStore = useUserStore();
  const rooms = ref<Room[]>([]);
  const currentRoom = ref<Room | null>(null);
  const participants = ref<RoomParticipant[]>([]);
  const queue = ref<QueueItem[]>([]);
  const messages = ref<ChatMessage[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  
  // Unsubscribe functions for Firestore listeners
  let unsubscribeRooms: (() => void) | null = null;
  let unsubscribeCurrentRoom: (() => void) | null = null;
  let unsubscribeParticipants: (() => void) | null = null;
  let unsubscribeQueue: (() => void) | null = null;
  let unsubscribeMessages: (() => void) | null = null;
  
  // Mock data for initial development (will be used as fallback)
  const mockRooms: Room[] = [
    { 
      id: '1', 
      name: 'Main Stage', 
      description: 'The main karaoke room',
      hostId: 'user123',
      hostName: 'John Doe',
      participantCount: 12,
      status: 'active',
      isPrivate: false,
      hasPassword: false,
      createdAt: new Date()
    },
    { 
      id: '2', 
      name: 'VIP Lounge', 
      description: 'Premium karaoke experience',
      hostId: 'user456',
      hostName: 'Jane Smith',
      participantCount: 5,
      status: 'active',
      isPrivate: true,
      hasPassword: true,
      createdAt: new Date()
    },
    { 
      id: '3', 
      name: 'Beginners Room', 
      description: 'Friendly environment for newcomers',
      hostId: 'user789',
      hostName: 'Mike Johnson',
      participantCount: 8,
      status: 'active',
      isPrivate: false,
      hasPassword: false,
      createdAt: new Date()
    }
  ];

  // Fetch all rooms
  const fetchRooms = async () => {
    try {
      loading.value = true;
      error.value = null;
      
      // Clean up previous listener if exists
      if (unsubscribeRooms) {
        unsubscribeRooms();
        unsubscribeRooms = null;
      }
      
      // Set up real-time listener for rooms
      const roomsQuery = query(
        collection(db, 'rooms'),
        orderBy('createdAt', 'desc')
      );
      
      unsubscribeRooms = onSnapshot(roomsQuery, (snapshot) => {
        const roomsList: Room[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          roomsList.push({
            id: doc.id,
            name: data.name,
            description: data.description,
            hostId: data.hostId,
            hostName: data.hostName,
            participantCount: data.participantCount,
            status: data.status,
            isPrivate: data.isPrivate,
            hasPassword: data.hasPassword,
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate(),
            maxParticipants: data.maxParticipants,
            currentSong: data.currentSong
          });
        });
        
        rooms.value = roomsList.length > 0 ? roomsList : mockRooms;
        loading.value = false;
      }, (err) => {
        console.error('Error fetching rooms:', err);
        error.value = err.message;
        rooms.value = mockRooms; // Fallback to mock data
        loading.value = false;
      });
      
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error setting up rooms listener:', err);
      rooms.value = mockRooms; // Fallback to mock data
      loading.value = false;
    }
  };

  // Get room by ID with real-time updates
  const fetchRoomById = async (roomId: string) => {
    try {
      loading.value = true;
      error.value = null;
      
      // Clean up previous listeners
      cleanupListeners();
      
      // Set up real-time listener for the room
      const roomRef = doc(db, 'rooms', roomId);
      
      unsubscribeCurrentRoom = onSnapshot(roomRef, (docSnapshot) => {
        if (docSnapshot.exists()) {
          const data = docSnapshot.data();
          currentRoom.value = {
            id: docSnapshot.id,
            name: data.name,
            description: data.description,
            hostId: data.hostId,
            hostName: data.hostName,
            participantCount: data.participantCount,
            status: data.status,
            isPrivate: data.isPrivate,
            hasPassword: data.hasPassword,
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate(),
            maxParticipants: data.maxParticipants,
            currentSong: data.currentSong
          };
          
          // Fetch participants, queue, and messages
          fetchParticipants(roomId);
          fetchQueue(roomId);
          fetchMessages(roomId);
          
        } else {
          currentRoom.value = null;
          error.value = 'Room not found';
        }
        loading.value = false;
      }, (err) => {
        console.error('Error fetching room:', err);
        error.value = err.message;
        loading.value = false;
      });
      
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error setting up room listener:', err);
      loading.value = false;
    }
  };

  // Fetch participants for a room
  const fetchParticipants = (roomId: string) => {
    try {
      // Clean up previous listener
      if (unsubscribeParticipants) {
        unsubscribeParticipants();
        unsubscribeParticipants = null;
      }
      
      const participantsRef = collection(db, 'rooms', roomId, 'participants');
      const participantsQuery = query(participantsRef, orderBy('joinedAt', 'asc'));
      
      unsubscribeParticipants = onSnapshot(participantsQuery, (snapshot) => {
        const participantsList: RoomParticipant[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          participantsList.push({
            userId: doc.id,
            displayName: data.displayName,
            joinedAt: data.joinedAt?.toDate() || new Date(),
            isHost: data.isHost || false
          });
        });
        
        participants.value = participantsList;
      }, (err) => {
        console.error('Error fetching participants:', err);
      });
      
    } catch (err) {
      console.error('Error setting up participants listener:', err);
    }
  };

  // Fetch queue for a room
  const fetchQueue = (roomId: string) => {
    try {
      // Clean up previous listener
      if (unsubscribeQueue) {
        unsubscribeQueue();
        unsubscribeQueue = null;
      }
      
      const queueRef = collection(db, 'rooms', roomId, 'queue');
      const queueQuery = query(queueRef, orderBy('addedAt', 'asc'));
      
      unsubscribeQueue = onSnapshot(queueQuery, (snapshot) => {
        const queueList: QueueItem[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          queueList.push({
            id: doc.id,
            songId: data.songId,
            title: data.title,
            artist: data.artist,
            addedBy: data.addedBy,
            addedByName: data.addedByName,
            addedAt: data.addedAt?.toDate() || new Date(),
            status: data.status
          });
        });
        
        queue.value = queueList;
      }, (err) => {
        console.error('Error fetching queue:', err);
      });
      
    } catch (err) {
      console.error('Error setting up queue listener:', err);
    }
  };

  // Fetch messages for a room
  const fetchMessages = (roomId: string) => {
    try {
      // Clean up previous listener
      if (unsubscribeMessages) {
        unsubscribeMessages();
        unsubscribeMessages = null;
      }
      
      const messagesRef = collection(db, 'rooms', roomId, 'messages');
      const messagesQuery = query(messagesRef, orderBy('timestamp', 'asc'));
      
      unsubscribeMessages = onSnapshot(messagesQuery, (snapshot) => {
        const messagesList: ChatMessage[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          messagesList.push({
            id: doc.id,
            text: data.text,
            userId: data.userId,
            userName: data.userName,
            timestamp: data.timestamp?.toDate() || new Date()
          });
        });
        
        messages.value = messagesList;
      }, (err) => {
        console.error('Error fetching messages:', err);
      });
      
    } catch (err) {
      console.error('Error setting up messages listener:', err);
    }
  };

  // Create new room
  const createRoom = async (roomData: Partial<Room>) => {
    try {
      loading.value = true;
      error.value = null;
      
      const auth = getAuth();
      const user = auth.currentUser;
      
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      const newRoomData = {
        name: roomData.name || 'New Room',
        description: roomData.description || '',
        hostId: user.uid,
        hostName: user.displayName || 'Anonymous',
        participantCount: 1, // Host is first participant
        status: 'active',
        isPrivate: roomData.isPrivate || false,
        hasPassword: !!roomData.password,
        password: roomData.password || null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        maxParticipants: roomData.maxParticipants || 20
      };
      
      // Add room to Firestore
      const roomRef = await addDoc(collection(db, 'rooms'), newRoomData);
      
      // Add host as first participant
      await setDoc(doc(db, 'rooms', roomRef.id, 'participants', user.uid), {
        displayName: user.displayName || 'Anonymous',
        joinedAt: serverTimestamp(),
        isHost: true
      });
      
      // Add welcome message
      await addDoc(collection(db, 'rooms', roomRef.id, 'messages'), {
        text: 'Welcome to the room! Let the karaoke begin!',
        userId: 'system',
        userName: 'System',
        timestamp: serverTimestamp()
      });
      
      // Get the created room
      const roomSnapshot = await getDoc(roomRef);
      const createdRoom = {
        id: roomRef.id,
        ...newRoomData,
        createdAt: new Date(),
        updatedAt: new Date()
      } as Room;
      
      // Set as current room
      currentRoom.value = createdRoom;
      
      return createdRoom;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error creating room:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Join room
  const joinRoom = async (roomId: string, password = '') => {
    try {
      loading.value = true;
      error.value = null;
      
      const auth = getAuth();
      const user = auth.currentUser;
      
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      // Get room data
      const roomRef = doc(db, 'rooms', roomId);
      const roomSnapshot = await getDoc(roomRef);
      
      if (!roomSnapshot.exists()) {
        throw new Error('Room not found');
      }
      
      const roomData = roomSnapshot.data();
      
      // Check password if required
      if (roomData.hasPassword && password !== roomData.password) {
        throw new Error('Incorrect password');
      }
      
      // Check if user is already a participant
      const participantRef = doc(db, 'rooms', roomId, 'participants', user.uid);
      const participantSnapshot = await getDoc(participantRef);
      
      if (!participantSnapshot.exists()) {
        // Add user as participant
        await setDoc(participantRef, {
          displayName: user.displayName || 'Anonymous',
          joinedAt: serverTimestamp(),
          isHost: false
        });
        
        // Increment participant count
        await updateDoc(roomRef, {
          participantCount: increment(1),
          updatedAt: serverTimestamp()
        });
        
        // Add join message
        await addDoc(collection(db, 'rooms', roomId, 'messages'), {
          text: `${user.displayName || 'Anonymous'} has joined the room`,
          userId: 'system',
          userName: 'System',
          timestamp: serverTimestamp()
        });
      }
      
      // Fetch room with real-time updates
      await fetchRoomById(roomId);
      
      return currentRoom.value;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error joining room:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Leave room
  const leaveRoom = async (roomId: string | null = null) => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      const targetRoomId = roomId || (currentRoom.value ? currentRoom.value.id : null);
      
      if (!targetRoomId) {
        return;
      }
      
      // Get room data
      const roomRef = doc(db, 'rooms', targetRoomId);
      const roomSnapshot = await getDoc(roomRef);
      
      if (!roomSnapshot.exists()) {
        throw new Error('Room not found');
      }
      
      const roomData = roomSnapshot.data();
      
      // Check if user is a participant
      const participantRef = doc(db, 'rooms', targetRoomId, 'participants', user.uid);
      const participantSnapshot = await getDoc(participantRef);
      
      if (participantSnapshot.exists()) {
        const participantData = participantSnapshot.data();
        const isHost = participantData.isHost;
        
        // If user is host, close the room or transfer host status
        if (isHost) {
          // Check if there are other participants
          const participantsQuery = query(
            collection(db, 'rooms', targetRoomId, 'participants'),
            where('isHost', '==', false)
          );
          const participantsSnapshot = await getDocs(participantsQuery);
          
          if (participantsSnapshot.empty) {
            // No other participants, close the room
            await updateDoc(roomRef, {
              status: 'closed',
              updatedAt: serverTimestamp()
            });
          } else {
            // Transfer host status to another participant
            const newHost = participantsSnapshot.docs[0];
            await updateDoc(doc(db, 'rooms', targetRoomId, 'participants', newHost.id), {
              isHost: true
            });
            
            await updateDoc(roomRef, {
              hostId: newHost.id,
              hostName: newHost.data().displayName,
              updatedAt: serverTimestamp()
            });
            
            // Add host transfer message
            await addDoc(collection(db, 'rooms', targetRoomId, 'messages'), {
              text: `${newHost.data().displayName} is now the host`,
              userId: 'system',
              userName: 'System',
              timestamp: serverTimestamp()
            });
          }
        }
        
        // Remove user from participants
        await deleteDoc(participantRef);
        
        // Decrement participant count
        await updateDoc(roomRef, {
          participantCount: increment(-1),
          updatedAt: serverTimestamp()
        });
        
        // Add leave message
        await addDoc(collection(db, 'rooms', targetRoomId, 'messages'), {
          text: `${user.displayName || 'Anonymous'} has left the room`,
          userId: 'system',
          userName: 'System',
          timestamp: serverTimestamp()
        });
      }
      
      // Reset current room if leaving current room
      if (currentRoom.value && currentRoom.value.id === targetRoomId) {
        currentRoom.value = null;
        cleanupListeners();
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error leaving room:', err);
    }
  };

  // Add song to queue
  const addToQueue = async (roomId: string, songData: { songId: string, title: string, artist: string }) => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      // Add song to queue
      await addDoc(collection(db, 'rooms', roomId, 'queue'), {
        songId: songData.songId,
        title: songData.title,
        artist: songData.artist,
        addedBy: user.uid,
        addedByName: user.displayName || 'Anonymous',
        addedAt: serverTimestamp(),
        status: 'pending'
      });
      
      // Add queue message
      await addDoc(collection(db, 'rooms', roomId, 'messages'), {
        text: `${user.displayName || 'Anonymous'} added "${songData.title}" by ${songData.artist} to the queue`,
        userId: 'system',
        userName: 'System',
        timestamp: serverTimestamp()
      });
      
      return true;
    } catch (err) {
      console.error('Error adding to queue:', err);
      throw err;
    }
  };

  // Update song status in queue
  const updateQueueItem = async (roomId: string, queueItemId: string, status: 'pending' | 'current' | 'completed' | 'skipped') => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      // Check if user is host
      const roomRef = doc(db, 'rooms', roomId);
      const roomSnapshot = await getDoc(roomRef);
      
      if (!roomSnapshot.exists()) {
        throw new Error('Room not found');
      }
      
      const roomData = roomSnapshot.data();
      
      // Only host can update queue status
      if (roomData.hostId !== user.uid) {
        throw new Error('Only the host can update the queue');
      }
      
      // Update queue item
      await updateDoc(doc(db, 'rooms', roomId, 'queue', queueItemId), {
        status: status
      });
      
      // If setting to current, update current song in room
      if (status === 'current') {
        const queueItemRef = doc(db, 'rooms', roomId, 'queue', queueItemId);
        const queueItemSnapshot = await getDoc(queueItemRef);
        
        if (queueItemSnapshot.exists()) {
          const queueItemData = queueItemSnapshot.data();
          
          await updateDoc(roomRef, {
            currentSong: `${queueItemData.title} - ${queueItemData.artist}`,
            updatedAt: serverTimestamp()
          });
        }
      }
      
      return true;
    } catch (err) {
      console.error('Error updating queue item:', err);
      throw err;
    }
  };
  
  // Vote for a queue item
  const voteForQueueItem = async (roomId: string, queueItemId: string) => {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('User must be logged in to vote');
      }
      
      const queueItemRef = doc(db, 'rooms', roomId, 'queue', queueItemId);
      
      // Get current queue item to check if user already voted
      const queueItemDoc = await getDoc(queueItemRef);
      if (!queueItemDoc.exists()) {
        throw new Error('Queue item not found');
      }
      
      const queueItemData = queueItemDoc.data();
      const votedBy = queueItemData.votedBy || [];
      
      // Check if user already voted
      if (votedBy.includes(currentUser.uid)) {
        // User already voted, remove vote
        await updateDoc(queueItemRef, {
          votes: increment(-1),
          votedBy: votedBy.filter((userId: string) => userId !== currentUser.uid)
        });
      } else {
        // User hasn't voted, add vote
        await updateDoc(queueItemRef, {
          votes: increment(1),
          votedBy: [...votedBy, currentUser.uid]
        });
      }
      
      return true;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error voting for queue item:', err);
      return false;
    }
  };

  // Send message to room chat
  const sendMessage = async (roomId: string, text: string) => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      // Add message
      await addDoc(collection(db, 'rooms', roomId, 'messages'), {
        text: text,
        userId: user.uid,
        userName: user.displayName || 'Anonymous',
        timestamp: serverTimestamp()
      });
      
      return true;
    } catch (err) {
      console.error('Error sending message:', err);
      throw err;
    }
  };

  // Clean up Firestore listeners
  const cleanupListeners = () => {
    if (unsubscribeCurrentRoom) {
      unsubscribeCurrentRoom();
      unsubscribeCurrentRoom = null;
    }
    
    if (unsubscribeParticipants) {
      unsubscribeParticipants();
      unsubscribeParticipants = null;
    }
    
    if (unsubscribeQueue) {
      unsubscribeQueue();
      unsubscribeQueue = null;
    }
    
    if (unsubscribeMessages) {
      unsubscribeMessages();
      unsubscribeMessages = null;
    }
  };

  // Get room by ID (non-reactive)
  const getRoomById = (roomId: string): Room | undefined => {
    return rooms.value.find(room => room.id === roomId);
  };

  // Computed properties for better performance
  const publicRooms = computed(() => {
    return rooms.value.filter(room => !room.isPrivate);
  });
  
  const activeRooms = computed(() => {
    return rooms.value.filter(room => room.status === 'active');
  });
  
  const roomsByParticipants = computed(() => {
    return [...rooms.value].sort((a, b) => b.participantCount - a.participantCount);
  });

  // Check if user is host of current room
  const isHost = computed(() => {
    const auth = getAuth();
    const user = auth.currentUser;
    
    if (!user || !currentRoom.value) {
      return false;
    }
    
    return currentRoom.value.hostId === user.uid;
  });

  // Clean up listeners when component is unmounted
  onUnmounted(() => {
    cleanupListeners();
    
    if (unsubscribeRooms) {
      unsubscribeRooms();
      unsubscribeRooms = null;
    }
  });

  return {
    // State
    rooms,
    currentRoom,
    participants,
    queue,
    messages,
    loading,
    error,
    
    // Computed
    publicRooms,
    activeRooms,
    roomsByParticipants,
    isHost,
    
    // Actions
    fetchRooms,
    fetchRoomById,
    createRoom,
    joinRoom,
    leaveRoom,
    getRoomById,
    addToQueue,
    updateQueueItem,
    voteForQueueItem,
    sendMessage,
    cleanupListeners
  };
});