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
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';
import { db, auth } from '../firebase/config';

export interface Event {
  id: string;
  name: string;
  description: string;
  date: Date | string;
  location: string;
  host: string;
  coverUrl?: string;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  maxSongsPerUser: number;
  submissionDeadline: Date | string;
  isPublic: boolean;
  participants: string[]; // Array of user IDs
  playlistId?: string; // Reference to the event playlist
  createdBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface EventParticipant {
  userId: string;
  displayName: string;
  registeredAt: Date;
  status: 'registered' | 'cancelled' | 'attended';
}

export const useEventsStore = defineStore('events', () => {
  const events = ref<Event[]>([]);
  const currentEvent = ref<Event | null>(null);
  const participants = ref<EventParticipant[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  
  // Mock data for initial development (will be replaced by Firebase data)
  const mockEvents: Event[] = [
    { 
      id: '1', 
      name: 'Friday Night Karaoke', 
      description: 'Join us for a fun night of singing!',
      date: '2023-12-15T19:00:00',
      location: 'Melody Bar',
      host: 'John Doe',
      coverUrl: 'https://via.placeholder.com/150?text=Friday',
      status: 'upcoming',
      maxSongsPerUser: 3,
      submissionDeadline: '2023-12-14T23:59:59',
      isPublic: true,
      participants: ['user1', 'user2'],
      playlistId: 'playlist1'
    },
    { 
      id: '2', 
      name: 'Holiday Sing-Along', 
      description: 'Festive karaoke night with holiday songs',
      date: '2023-12-22T18:00:00',
      location: 'Music Lounge',
      host: 'Jane Smith',
      coverUrl: 'https://via.placeholder.com/150?text=Holiday',
      status: 'upcoming',
      maxSongsPerUser: 4,
      submissionDeadline: '2023-12-21T23:59:59',
      isPublic: true,
      participants: [],
      playlistId: 'playlist2'
    },
    { 
      id: '3', 
      name: 'New Year\'s Eve Karaoke', 
      description: 'Ring in the new year with your favorite songs',
      date: '2023-12-31T20:00:00',
      location: 'Rhythm Club',
      host: 'Mike Johnson',
      coverUrl: 'https://via.placeholder.com/150?text=NewYear',
      status: 'upcoming',
      maxSongsPerUser: 5,
      submissionDeadline: '2023-12-30T23:59:59',
      isPublic: false,
      participants: ['user1'],
      playlistId: 'playlist3'
    }
  ];

  // Computed properties
  const upcomingEvents = computed(() => {
    const now = new Date();
    return events.value
      .filter(event => {
        const eventDate = new Date(event.date);
        return eventDate > now && event.status === 'upcoming';
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  });
  
  const pastEvents = computed(() => {
    const now = new Date();
    return events.value
      .filter(event => {
        const eventDate = new Date(event.date);
        return eventDate < now || event.status === 'completed';
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  });
  
  const isUserRegistered = computed(() => {
    if (!currentEvent.value || !auth.currentUser) return false;
    return currentEvent.value.participants.includes(auth.currentUser.uid);
  });
  
  const canSubmitSongs = computed(() => {
    if (!currentEvent.value || !auth.currentUser) return false;
    const now = new Date();
    return new Date(currentEvent.value.submissionDeadline) > now;
  });

  // Initialize with mock data for development
  if (import.meta.env.DEV) {
    events.value = mockEvents;
  }

  // Fetch events from Firebase
  const fetchEvents = async () => {
    try {
      loading.value = true;
      error.value = null;
      
      // In development mode, use mock data
      if (import.meta.env.DEV && !import.meta.env.VITE_USE_FIREBASE) {
        await new Promise(resolve => setTimeout(resolve, 500));
        events.value = mockEvents;
        return;
      }
      
      // Fetch from Firebase
      const eventsRef = collection(db, 'events');
      const q = query(eventsRef, orderBy('date', 'desc'));
      const querySnapshot = await getDocs(q);
      
      events.value = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          date: data.date instanceof Timestamp ? data.date.toDate() : data.date,
          submissionDeadline: data.submissionDeadline instanceof Timestamp 
            ? data.submissionDeadline.toDate() 
            : data.submissionDeadline,
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : data.createdAt,
          updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : data.updatedAt
        } as Event;
      });
      
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error fetching events:', err);
    } finally {
      loading.value = false;
    }
  };

  // Fetch a single event by ID
  const fetchEventById = async (eventId: string) => {
    try {
      loading.value = true;
      error.value = null;
      
      // In development mode, use mock data
      if (import.meta.env.DEV && !import.meta.env.VITE_USE_FIREBASE) {
        await new Promise(resolve => setTimeout(resolve, 300));
        const event = mockEvents.find(e => e.id === eventId);
        if (event) {
          currentEvent.value = event;
        } else {
          error.value = 'Événement non trouvé';
          currentEvent.value = null;
        }
        return;
      }
      
      // Fetch from Firebase
      const eventRef = doc(db, 'events', eventId);
      const eventDoc = await getDoc(eventRef);
      
      if (eventDoc.exists()) {
        const data = eventDoc.data();
        currentEvent.value = {
          id: eventDoc.id,
          ...data,
          date: data.date instanceof Timestamp ? data.date.toDate() : data.date,
          submissionDeadline: data.submissionDeadline instanceof Timestamp 
            ? data.submissionDeadline.toDate() 
            : data.submissionDeadline,
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : data.createdAt,
          updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : data.updatedAt
        } as Event;
        
        // Fetch participants
        await fetchEventParticipants(eventId);
      } else {
        error.value = 'Événement non trouvé';
        currentEvent.value = null;
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error fetching event:', err);
      currentEvent.value = null;
    } finally {
      loading.value = false;
    }
  };

  // Create new event
  const createEvent = async (eventData: Partial<Event>) => {
    try {
      loading.value = true;
      error.value = null;
      
      // In development mode, use mock data
      if (import.meta.env.DEV && !import.meta.env.VITE_USE_FIREBASE) {
        await new Promise(resolve => setTimeout(resolve, 300));
        const newId = (Math.max(...events.value.map(e => parseInt(e.id))) + 1).toString();
        const now = new Date();
        
        const newEvent: Event = {
          id: newId,
          ...eventData as Event,
          createdAt: now,
          updatedAt: now,
          createdBy: auth.currentUser?.uid || 'anonymous',
          participants: []
        };
        
        events.value.push(newEvent);
        return newId;
      }
      
      // Create in Firebase
      if (!auth.currentUser) {
        throw new Error('Utilisateur non authentifié');
      }
      
      const eventsRef = collection(db, 'events');
      const now = new Date();
      
      const newEvent = {
        ...eventData,
        createdBy: auth.currentUser.uid,
        createdAt: now,
        updatedAt: now,
        date: eventData.date instanceof Date ? Timestamp.fromDate(eventData.date) : eventData.date,
        submissionDeadline: eventData.submissionDeadline instanceof Date 
          ? Timestamp.fromDate(eventData.submissionDeadline) 
          : eventData.submissionDeadline,
        participants: []
      };
      
      const docRef = await addDoc(eventsRef, newEvent);
      
      // Add to local state
      events.value.push({
        ...eventData as Event,
        id: docRef.id,
        createdBy: auth.currentUser.uid,
        createdAt: now,
        updatedAt: now,
        participants: []
      });
      
      return docRef.id;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error creating event:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };
  
  // Update an existing event
  const updateEvent = async (eventId: string, eventData: Partial<Event>) => {
    try {
      loading.value = true;
      error.value = null;
      
      // In development mode, use mock data
      if (import.meta.env.DEV && !import.meta.env.VITE_USE_FIREBASE) {
        await new Promise(resolve => setTimeout(resolve, 300));
        const index = events.value.findIndex(e => e.id === eventId);
        if (index !== -1) {
          const now = new Date();
          events.value[index] = {
            ...events.value[index],
            ...eventData,
            updatedAt: now
          };
          
          if (currentEvent.value?.id === eventId) {
            currentEvent.value = {
              ...currentEvent.value,
              ...eventData,
              updatedAt: now
            };
          }
        } else {
          throw new Error('Événement non trouvé');
        }
        return;
      }
      
      // Update in Firebase
      const eventRef = doc(db, 'events', eventId);
      const now = new Date();
      
      const updateData = {
        ...eventData,
        updatedAt: now
      };
      
      // Convert dates to Firestore Timestamps
      if (eventData.date instanceof Date) {
        updateData.date = Timestamp.fromDate(eventData.date);
      }
      
      if (eventData.submissionDeadline instanceof Date) {
        updateData.submissionDeadline = Timestamp.fromDate(eventData.submissionDeadline);
      }
      
      await updateDoc(eventRef, updateData);
      
      // Update local state
      const index = events.value.findIndex(e => e.id === eventId);
      if (index !== -1) {
        events.value[index] = {
          ...events.value[index],
          ...eventData,
          updatedAt: now
        };
      }
      
      if (currentEvent.value?.id === eventId) {
        currentEvent.value = {
          ...currentEvent.value,
          ...eventData,
          updatedAt: now
        };
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error updating event:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };
  
  // Delete an event
  const deleteEvent = async (eventId: string) => {
    try {
      loading.value = true;
      error.value = null;
      
      // In development mode, use mock data
      if (import.meta.env.DEV && !import.meta.env.VITE_USE_FIREBASE) {
        await new Promise(resolve => setTimeout(resolve, 300));
        events.value = events.value.filter(e => e.id !== eventId);
        
        if (currentEvent.value?.id === eventId) {
          currentEvent.value = null;
        }
        return;
      }
      
      // Delete from Firebase
      const eventRef = doc(db, 'events', eventId);
      await deleteDoc(eventRef);
      
      // Update local state
      events.value = events.value.filter(e => e.id !== eventId);
      
      if (currentEvent.value?.id === eventId) {
        currentEvent.value = null;
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error deleting event:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };
  
  // Register for an event
  const registerForEvent = async (eventId: string, displayName: string) => {
    try {
      loading.value = true;
      error.value = null;
      
      if (!auth.currentUser) {
        throw new Error('Utilisateur non authentifié');
      }
      
      const userId = auth.currentUser.uid;
      
      // In development mode, use mock data
      if (import.meta.env.DEV && !import.meta.env.VITE_USE_FIREBASE) {
        await new Promise(resolve => setTimeout(resolve, 300));
        
        const eventIndex = events.value.findIndex(e => e.id === eventId);
        if (eventIndex === -1) {
          throw new Error('Événement non trouvé');
        }
        
        // Add user to participants
        if (!events.value[eventIndex].participants.includes(userId)) {
          events.value[eventIndex].participants.push(userId);
        }
        
        // Update current event if needed
        if (currentEvent.value?.id === eventId) {
          currentEvent.value.participants.push(userId);
        }
        
        // Add to participants list
        const now = new Date();
        const participantData: EventParticipant = {
          userId,
          displayName,
          registeredAt: now,
          status: 'registered'
        };
        
        participants.value.push(participantData);
        return;
      }
      
      // Register in Firebase
      const participantRef = doc(db, 'events', eventId, 'participants', userId);
      const now = new Date();
      
      const participantData: EventParticipant = {
        userId,
        displayName,
        registeredAt: now,
        status: 'registered'
      };
      
      // Add user ID to event participants array
      await updateDoc(doc(db, 'events', eventId), {
        participants: arrayUnion(userId)
      });
      
      // Create participant document
      await updateDoc(participantRef, participantData);
      
      // Update local state
      participants.value.push(participantData);
      
      // Update current event if needed
      if (currentEvent.value?.id === eventId) {
        if (!currentEvent.value.participants.includes(userId)) {
          currentEvent.value.participants.push(userId);
        }
      }
      
      // Update events list
      const eventIndex = events.value.findIndex(e => e.id === eventId);
      if (eventIndex !== -1 && !events.value[eventIndex].participants.includes(userId)) {
        events.value[eventIndex].participants.push(userId);
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error registering for event:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };
  
  // Cancel registration for an event
  const cancelRegistration = async (eventId: string) => {
    try {
      loading.value = true;
      error.value = null;
      
      if (!auth.currentUser) {
        throw new Error('Utilisateur non authentifié');
      }
      
      const userId = auth.currentUser.uid;
      
      // In development mode, use mock data
      if (import.meta.env.DEV && !import.meta.env.VITE_USE_FIREBASE) {
        await new Promise(resolve => setTimeout(resolve, 300));
        
        // Update events list
        const eventIndex = events.value.findIndex(e => e.id === eventId);
        if (eventIndex !== -1) {
          events.value[eventIndex].participants = events.value[eventIndex].participants.filter(id => id !== userId);
        }
        
        // Update current event if needed
        if (currentEvent.value?.id === eventId) {
          currentEvent.value.participants = currentEvent.value.participants.filter(id => id !== userId);
        }
        
        // Update participant status
        const participantIndex = participants.value.findIndex(p => p.userId === userId);
        if (participantIndex !== -1) {
          participants.value[participantIndex].status = 'cancelled';
        }
        
        return;
      }
      
      // Cancel in Firebase
      const participantRef = doc(db, 'events', eventId, 'participants', userId);
      
      // Update participant status
      await updateDoc(participantRef, {
        status: 'cancelled'
      });
      
      // Remove user ID from event participants array
      await updateDoc(doc(db, 'events', eventId), {
        participants: arrayRemove(userId)
      });
      
      // Update local state
      const participantIndex = participants.value.findIndex(p => p.userId === userId);
      if (participantIndex !== -1) {
        participants.value[participantIndex].status = 'cancelled';
      }
      
      // Update current event if needed
      if (currentEvent.value?.id === eventId) {
        currentEvent.value.participants = currentEvent.value.participants.filter(id => id !== userId);
      }
      
      // Update events list
      const eventIndex = events.value.findIndex(e => e.id === eventId);
      if (eventIndex !== -1) {
        events.value[eventIndex].participants = events.value[eventIndex].participants.filter(id => id !== userId);
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error cancelling registration:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };
  
  // Fetch participants for an event
  const fetchEventParticipants = async (eventId: string) => {
    try {
      loading.value = true;
      
      // In development mode, use mock data
      if (import.meta.env.DEV && !import.meta.env.VITE_USE_FIREBASE) {
        await new Promise(resolve => setTimeout(resolve, 300));
        // Mock participants data
        participants.value = [
          {
            userId: 'user1',
            displayName: 'John Doe',
            registeredAt: new Date('2023-11-01'),
            status: 'registered'
          },
          {
            userId: 'user2',
            displayName: 'Jane Smith',
            registeredAt: new Date('2023-11-02'),
            status: 'registered'
          }
        ];
        return;
      }
      
      // Fetch from Firebase
      const participantsRef = collection(db, 'events', eventId, 'participants');
      const querySnapshot = await getDocs(participantsRef);
      
      participants.value = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          userId: doc.id,
          ...data,
          registeredAt: data.registeredAt instanceof Timestamp 
            ? data.registeredAt.toDate() 
            : data.registeredAt
        } as EventParticipant;
      });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error fetching participants:', err);
    } finally {
      loading.value = false;
    }
  };

  return {
    events,
    currentEvent,
    participants,
    loading,
    error,
    upcomingEvents,
    pastEvents,
    isUserRegistered,
    canSubmitSongs,
    fetchEvents,
    fetchEventById,
    createEvent,
    updateEvent,
    deleteEvent,
    registerForEvent,
    cancelRegistration,
    fetchEventParticipants
  };
});