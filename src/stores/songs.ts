import { defineStore } from 'pinia';
import { ref } from 'vue';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  getDocs, 
  limit,
  startAt,
  endAt,
  getFirestore 
} from 'firebase/firestore';
import { db } from '../firebase/config';

// Define Song interface for type safety
export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  coverUrl: string;
}

export const useSongStore = defineStore('songs', () => {
  const songs = ref<Song[]>([]);
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);
  
  // Mock data for initial development
  const mockSongs = [
    { 
      id: '1', 
      title: 'Bohemian Rhapsody', 
      artist: 'Queen', 
      album: 'A Night at the Opera',
      duration: '5:55',
      coverUrl: 'https://via.placeholder.com/150?text=Queen'
    },
    { 
      id: '2', 
      title: 'Sweet Child O\' Mine', 
      artist: 'Guns N\' Roses', 
      album: 'Appetite for Destruction',
      duration: '5:56',
      coverUrl: 'https://via.placeholder.com/150?text=GNR'
    },
    { 
      id: '3', 
      title: 'Billie Jean', 
      artist: 'Michael Jackson', 
      album: 'Thriller',
      duration: '4:54',
      coverUrl: 'https://via.placeholder.com/150?text=MJ'
    },
    { 
      id: '4', 
      title: 'Smells Like Teen Spirit', 
      artist: 'Nirvana', 
      album: 'Nevermind',
      duration: '5:01',
      coverUrl: 'https://via.placeholder.com/150?text=Nirvana'
    },
    { 
      id: '5', 
      title: 'Hotel California', 
      artist: 'Eagles', 
      album: 'Hotel California',
      duration: '6:30',
      coverUrl: 'https://via.placeholder.com/150?text=Eagles'
    },
    { 
      id: '6', 
      title: 'Imagine', 
      artist: 'John Lennon', 
      album: 'Imagine',
      duration: '3:04',
      coverUrl: 'https://via.placeholder.com/150?text=Lennon'
    }
  ];

  // Initialize with mock data
  songs.value = mockSongs;

  // Fetch songs from Firestore
  const fetchSongs = async () => {
    try {
      loading.value = true;
      error.value = null;
      
      // Check if we have Firebase available
      if (typeof db !== 'undefined') {
        const songsCollection = collection(db, 'songs');
        const songsQuery = query(songsCollection, orderBy('title'), limit(50));
        const snapshot = await getDocs(songsQuery);
        
        if (!snapshot.empty) {
          songs.value = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Song[];
        } else {
          // Fallback to mock data if no songs in Firestore
          songs.value = mockSongs;
        }
      } else {
        // Fallback to mock data if Firebase is not available
        songs.value = mockSongs;
      }
      
    } catch (err: any) {
      error.value = err.message || 'An error occurred while fetching songs';
      console.error('Error fetching songs:', err);
      // Fallback to mock data on error
      songs.value = mockSongs;
    } finally {
      loading.value = false;
    }
  };

  // Search songs
  const searchSongs = async (searchTerm: string) => {
    if (!searchTerm.trim()) {
      return fetchSongs();
    }
    
    try {
      loading.value = true;
      error.value = null;
      
      if (typeof db !== 'undefined') {
        const term = searchTerm.toLowerCase();
        const songsCollection = collection(db, 'songs');
        
        // Create queries for title and artist
        const titleQuery = query(
          songsCollection, 
          orderBy('title_lower'),
          startAt(term),
          endAt(term + '\uf8ff'),
          limit(20)
        );
        
        const artistQuery = query(
          songsCollection, 
          orderBy('artist_lower'),
          startAt(term),
          endAt(term + '\uf8ff'),
          limit(20)
        );
        
        // Execute both queries in parallel
        const [titleSnapshot, artistSnapshot] = await Promise.all([
          getDocs(titleQuery),
          getDocs(artistQuery)
        ]);
        
        // Process results
        const titleResults = titleSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Song[];
        
        const artistResults = artistSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Song[];
        
        // Combine and remove duplicates
        const combinedResults = [...titleResults];
        artistResults.forEach(song => {
          if (!combinedResults.some(s => s.id === song.id)) {
            combinedResults.push(song);
          }
        });
        
        songs.value = combinedResults;
      } else {
        // Fallback to filtering mock data if Firebase is not available
        const term = searchTerm.toLowerCase();
        songs.value = mockSongs.filter(song => 
          song.title.toLowerCase().includes(term) || 
          song.artist.toLowerCase().includes(term) ||
          song.album.toLowerCase().includes(term)
        );
      }
      
    } catch (err: any) {
      error.value = err.message || 'An error occurred while searching songs';
      console.error('Error searching songs:', err);
      
      // Fallback to filtering mock data on error
      const term = searchTerm.toLowerCase();
      songs.value = mockSongs.filter(song => 
        song.title.toLowerCase().includes(term) || 
        song.artist.toLowerCase().includes(term) ||
        song.album.toLowerCase().includes(term)
      );
    } finally {
      loading.value = false;
    }
  };

  return {
    songs,
    loading,
    error,
    fetchSongs,
    searchSongs
  };
});