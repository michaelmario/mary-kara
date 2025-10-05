import { defineStore } from 'pinia';
import { ref, onUnmounted } from 'vue';
import { auth, db } from "../firebase/config";
import { doc, setDoc, serverTimestamp, collection, query, where, onSnapshot } from 'firebase/firestore';
import { onDisconnect } from 'firebase/database';
import { onAuthStateChanged } from 'firebase/auth';
import { useUserStore } from './user';

export const usePresenceStore = defineStore('presence', () => {
  const onlineUsers = ref<Record<string, any>>({});
  const isTracking = ref(false);
  let presenceRef: any = null;
  let unsubscribePresence: any = null;

  // Start tracking presence when user logs in
  const startTracking = async () => {
    if (isTracking.value) return;
    
    const userStore = useUserStore();
    let userId;
    let isLocalGuest = false;
    
    // Check if we have a real Firebase user or a local guest user
    if (auth.currentUser) {
      userId = auth.currentUser.uid;
    } else {
      // Check for local guest user in localStorage
      const localGuest = localStorage.getItem('guestUser');
      if (localGuest) {
        const guestData = JSON.parse(localGuest);
        userId = guestData.uid;
        isLocalGuest = true;
      } else {
        // No user at all, can't track presence
        return;
      }
    }
    
    // Create a reference to this user's presence
    presenceRef = doc(db, 'presence', userId);
    
    // Get user profile data for Firebase users
    let userData = null;
    if (!isLocalGuest) {
      userData = await userStore.getUserProfile();
    }
    
    try {
      // Set the user's presence
      await setDoc(presenceRef, {
        userId,
        displayName: isLocalGuest ? 
          JSON.parse(localStorage.getItem('guestUser') || '{}').displayName || 'Guest User' : 
          userData?.displayName || auth.currentUser?.displayName || 'Guest User',
        isOnline: true,
        lastSeen: serverTimestamp(),
        isGuest: isLocalGuest || (auth.currentUser && auth.currentUser.isAnonymous)
      });
      
      // Remove the status when user disconnects (only for Firebase auth users)
      if (auth.currentUser) {
        onDisconnect(presenceRef).update({
          isOnline: false,
          lastSeen: serverTimestamp()
        });
      }
      
      isTracking.value = true;
    } catch (error) {
      console.error("Error setting presence:", error);
      // Continue without presence tracking if there's an error
    }
    
    // Listen for online users
    const presenceQuery = query(collection(db, 'presence'), where('isOnline', '==', true));
    unsubscribePresence = onSnapshot(presenceQuery, (snapshot) => {
      const users: Record<string, any> = {};
      snapshot.forEach((doc) => {
        users[doc.id] = doc.data();
      });
      onlineUsers.value = users;
    });
  };
  
  // Stop tracking presence when user logs out
  const stopTracking = async () => {
    if (!isTracking.value || !presenceRef) return;
    
    try {
      // Update status to offline
      // Check for both Firebase users and local guest users
      const localGuest = localStorage.getItem('guestUser');
      if (auth.currentUser || localGuest) {
        await setDoc(presenceRef, {
          isOnline: false,
          lastSeen: serverTimestamp()
        }, { merge: true });
      }
    } catch (error) {
      console.error("Error updating offline status:", error);
      // Continue with cleanup even if there's an error
    }
    
    // Unsubscribe from presence updates
    if (unsubscribePresence) {
      unsubscribePresence();
      unsubscribePresence = null;
    }
    
    isTracking.value = false;
    presenceRef = null;
  };
  
  // Initialize presence tracking
  const initPresence = () => {
    // Listen for auth state changes
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        startTracking();
      } else {
        // Check for local guest user
        const localGuest = localStorage.getItem('guestUser');
        if (localGuest) {
          startTracking(); // Start tracking for local guest
        } else {
          stopTracking();
        }
      }
    });
    
    // Clean up on component unmount
    onUnmounted(() => {
      if (unsubscribeAuth) unsubscribeAuth();
      stopTracking();
    });
  };
  
  return {
    onlineUsers,
    isTracking,
    startTracking,
    stopTracking,
    initPresence
  };
});