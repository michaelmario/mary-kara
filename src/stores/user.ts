import { defineStore } from 'pinia';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInAnonymously,
  updateProfile
} from 'firebase/auth';
import { ref, computed } from 'vue';
import { getFirestore, doc, getDoc, setDoc, updateDoc, collection, getDocs, writeBatch } from 'firebase/firestore';

// Define user roles
export const UserRole = {
  STANDARD: 'standard',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin'
};

// Import Firebase Auth types
import type { User as FirebaseUser } from 'firebase/auth';

// Define User interface extending Firebase User type
type User = FirebaseUser;

export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null);
  const userRole = ref(UserRole.STANDARD); // Default role
  const loading = ref(true);
  const error = ref<string | null>(null);

  const auth = getAuth();
  const db = getFirestore();

  // Initialize auth state
  onAuthStateChanged(auth, async (currentUser) => {
    loading.value = true;
    
    if (currentUser) {
      user.value = currentUser;
      
      // Fetch user role from Firestore
      try {
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
          userRole.value = userDoc.data().role || UserRole.STANDARD;
        } else {
          // Create new user document with default role
          await setDoc(doc(db, 'users', currentUser.uid), {
            email: currentUser.email,
            role: UserRole.STANDARD,
            createdAt: new Date()
          });
          userRole.value = UserRole.STANDARD;
        }
      } catch (err) {
        console.error('Error fetching user role:', err);
        userRole.value = UserRole.STANDARD;
      }
    } else {
      user.value = null;
      userRole.value = UserRole.STANDARD;
    }
    
    loading.value = false;
  });

  // Login with email and password
  const login = async (email: string, password: string) => {
    try {
      error.value = null;
      loading.value = true;
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      user.value = userCredential.user;
      return userCredential.user;
    } catch (err: any) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Register with email and password
  const register = async (email: string, password: string) => {
    try {
      error.value = null;
      loading.value = true;
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      user.value = userCredential.user;
      return userCredential.user;
    } catch (err: any) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Login with Google
  const loginWithGoogle = async () => {
    try {
      error.value = null;
      loading.value = true;
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      user.value = userCredential.user;
      return userCredential.user;
    } catch (err: any) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };
  
  // Login as guest (anonymous)
  const loginAsGuest = async () => {
    try {
      error.value = null;
      loading.value = true;
      
      // Try to sign in anonymously
      try {
        const userCredential = await signInAnonymously(auth);
        
        // Set display name for guest user
        if (userCredential.user) {
          await updateProfile(userCredential.user, {
            displayName: `Guest_${Math.floor(Math.random() * 10000)}`
          });
          
          // Create user document in Firestore
          await setDoc(doc(db, 'users', userCredential.user.uid), {
            isGuest: true,
            displayName: userCredential.user.displayName,
            role: UserRole.STANDARD,
            createdAt: new Date()
          });
          
          user.value = userCredential.user;
          return userCredential.user;
        }
      } catch (anonError: any) {
        console.error('Anonymous auth failed:', anonError.message);
        
        // If anonymous auth is disabled, create a local guest session
        if (anonError.code === 'auth/admin-restricted-operation' || 
            anonError.code === 'auth/operation-not-allowed') {
          
          // Create a simulated guest user object
          const guestUserObj = {
            uid: `guest_${Date.now()}`,
            email: null,
            displayName: `Guest_${Math.floor(Math.random() * 10000)}`,
            isAnonymous: true,
            isGuest: true,
            emailVerified: false,
            phoneNumber: null,
            photoURL: null,
            refreshToken: '',
            tenantId: null,
            metadata: {
              creationTime: new Date().toISOString(),
              lastSignInTime: new Date().toISOString()
            },
            providerId: 'guest',
            delete: async () => Promise.resolve(),
            getIdToken: async () => Promise.resolve(''),
            getIdTokenResult: async () => Promise.resolve({ token: '', claims: {}, expirationTime: '', authTime: '', issuedAtTime: '', signInProvider: null, signInSecondFactor: null }),
            reload: async () => Promise.resolve(),
            toJSON: () => ({}),
            providerData: []
          };
          
          // Cast to unknown first, then to User to avoid TypeScript errors
          const guestUser = guestUserObj as unknown as User;
          
          user.value = guestUser;
          localStorage.setItem('guestUser', JSON.stringify(guestUser));
          return guestUser;
        } else {
          throw anonError; // Re-throw if it's a different error
        }
      }
    } catch (err: any) {
      error.value = err.message || 'Failed to login as guest. Please try again.';
      console.error('Guest login error:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Logout
  const logout = async () => {
    try {
      await signOut(auth);
      user.value = null;
    } catch (err: any) {
      error.value = err.message;
      throw err;
    }
  };

  // Computed properties for role checks
  const isAdmin = computed(() => {
    return userRole.value === UserRole.ADMIN || userRole.value === UserRole.SUPER_ADMIN;
  });
  
  const isSuperAdmin = computed(() => {
    return userRole.value === UserRole.SUPER_ADMIN;
  });
  
  // Permission-based checks
  const canCreatePlaylists = computed(() => {
    return isAdmin.value;
  });
  
  const canManageUsers = computed(() => 
    isSuperAdmin.value
  );
  
  // Update user role (admin function)
  const updateUserRole = async (userId: string, newRole: string) => {
    try {
      if (!isAdmin.value) {
        throw new Error('Permission denied: Only admins can update user roles');
      }
      
      // Super admins can only be managed by other super admins
      if (newRole === UserRole.SUPER_ADMIN && !isSuperAdmin.value) {
        throw new Error('Permission denied: Only super admins can create super admin accounts');
      }
      
      await setDoc(doc(db, 'users', userId), { role: newRole }, { merge: true });
      return true;
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Unknown error';
      throw err;
    }
  };

  // Get user profile
  const getUserProfile = async () => {
    if (!user.value) return null;
    
    try {
      const userDoc = await getDoc(doc(db, 'users', user.value.uid));
      if (userDoc.exists()) {
        return userDoc.data();
      }
      return null;
    } catch (err) {
      console.error('Error fetching user profile:', err);
      error.value = 'Failed to load profile';
      return null;
    }
  };

  interface ProfileData {
    displayName?: string;
    [key: string]: any;
  }

  // Update user profile
  const updateUserProfile = async (profileData: ProfileData) => {
    if (!user.value) throw new Error('User not authenticated');
    
    try {
      // Update Firestore document
      await updateDoc(doc(db, 'users', user.value.uid), profileData);
      
      // Update display name in Firebase Auth if provided
      if (profileData.displayName) {
        await updateProfile(user.value, {
          displayName: profileData.displayName
        });
      }
      
      return true;
    } catch (err) {
      console.error('Error updating profile:', err);
      error.value = 'Failed to update profile';
      throw err;
    }
  };
  
  // Update guest display name (for anonymous users)
  const updateGuestDisplayName = async (displayName: string) => {
    if (!user.value || !user.value.isAnonymous) return;
    
    try {
      await updateProfile(user.value, { displayName });
      return true;
    } catch (err) {
      console.error('Error updating guest display name:', err);
      error.value = 'Failed to update display name';
      throw err;
    }
  };

  // RGPD functions
  const getUserPlaylists = async () => {
    if (!user.value) return [];
    
    try {
      const playlistsRef = collection(db, 'users', user.value.uid, 'playlists');
      const playlistsSnapshot = await getDocs(playlistsRef);
      return playlistsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Error fetching user playlists:', error);
      return [];
    }
  };

  const getUserFavorites = async () => {
    if (!user.value) return [];
    
    try {
      const favoritesRef = collection(db, 'users', user.value.uid, 'favorites');
      const favoritesSnapshot = await getDocs(favoritesRef);
      return favoritesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Error fetching user favorites:', error);
      return [];
    }
  };

  const getUserHistory = async () => {
    if (!user.value) return [];
    
    try {
      const historyRef = collection(db, 'users', user.value.uid, 'history');
      const historySnapshot = await getDocs(historyRef);
      return historySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Error fetching user history:', error);
      return [];
    }
  };

  const deleteUserAccount = async () => {
    if (!user.value) throw new Error('No user logged in');
    
    try {
      // 1. Delete user data from Firestore
      const batch = writeBatch(db);
      
      // Delete playlists
      const playlistsRef = collection(db, 'users', user.value.uid, 'playlists');
      const playlistsSnapshot = await getDocs(playlistsRef);
      playlistsSnapshot.docs.forEach(doc => batch.delete(doc.ref));
      
      // Delete favorites
      const favoritesRef = collection(db, 'users', user.value.uid, 'favorites');
      const favoritesSnapshot = await getDocs(favoritesRef);
      favoritesSnapshot.docs.forEach(doc => batch.delete(doc.ref));
      
      // Delete history
      const historyRef = collection(db, 'users', user.value.uid, 'history');
      const historySnapshot = await getDocs(historyRef);
      historySnapshot.docs.forEach(doc => batch.delete(doc.ref));
      
      // Delete user document
      batch.delete(doc(db, 'users', user.value.uid));
      
      // Commit batch
      await batch.commit();
      
      // 2. Delete Firebase Auth user
      await user.value.delete();
      
      // 3. Reset store
      user.value = null;
      userRole.value = UserRole.STANDARD;
      
      return true;
    } catch (error) {
      console.error('Error deleting user account:', error);
      throw error;
    }
  };

  return {
    user,
    userRole,
    loading,
    error,
    login,
    register,
    loginWithGoogle,
    loginAsGuest,
    logout,
    isAdmin,
    isSuperAdmin,
    canCreatePlaylists,
    canManageUsers,
    updateUserRole,
    getUserProfile,
    updateUserProfile,
    updateGuestDisplayName,
    // RGPD methods
    getUserPlaylists,
    getUserFavorites,
    getUserHistory,
    deleteUserAccount
  };
});