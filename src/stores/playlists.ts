import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  songCount: number;
  createdBy: string;
  songs: string[];
}

export const usePlaylistsStore = defineStore('playlists', () => {
  const playlists = ref<Playlist[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  
  // Mock data for initial development
  const mockPlaylists: Playlist[] = [
    { 
      id: '1', 
      name: 'My Favorites', 
      description: 'All my favorite songs',
      coverUrl: 'https://via.placeholder.com/150?text=Favorites',
      songCount: 12,
      createdBy: 'user123',
      songs: ['1', '3', '5']
    },
    { 
      id: '2', 
      name: 'Party Mix', 
      description: 'Perfect for parties',
      coverUrl: 'https://via.placeholder.com/150?text=Party',
      songCount: 8,
      createdBy: 'user123',
      songs: ['2', '4', '6']
    },
    { 
      id: '3', 
      name: 'Chill Vibes', 
      description: 'Relaxing songs for downtime',
      coverUrl: 'https://via.placeholder.com/150?text=Chill',
      songCount: 5,
      createdBy: 'user123',
      songs: ['1', '6']
    }
  ];

  // Initialize with mock data
  playlists.value = mockPlaylists;

  // Fetch playlists
  const fetchPlaylists = async () => {
    try {
      loading.value = true;
      error.value = null;
      
      // For development, use mock data
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      playlists.value = mockPlaylists;
      
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error fetching playlists:', err);
    } finally {
      loading.value = false;
    }
  };

  // Create new playlist
  const createPlaylist = async (playlistData: Partial<Playlist>) => {
    try {
      loading.value = true;
      error.value = null;
      
      // For development, add to mock data
      const newPlaylist: Playlist = {
        id: Date.now().toString(),
        name: '',
        description: '',
        coverUrl: '',
        songCount: 0,
        songs: [],
        createdBy: 'user123', // In production, use actual user ID
        ...playlistData
      };
      
      playlists.value.push(newPlaylist);
      
      return newPlaylist;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error creating playlist:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Add song to playlist
  const addSongToPlaylist = async (playlistId: string, songId: string) => {
    try {
      const playlist = playlists.value.find(p => p.id === playlistId);
      if (!playlist) {
        throw new Error('Playlist not found');
      }
      
      if (!playlist.songs.includes(songId)) {
        playlist.songs.push(songId);
        playlist.songCount = playlist.songs.length;
      }
      
      return playlist;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error adding song to playlist:', err);
      throw err;
    }
  };

  // Remove song from playlist
  const removeSongFromPlaylist = async (playlistId: string, songId: string) => {
    try {
      const playlist = playlists.value.find(p => p.id === playlistId);
      if (!playlist) {
        throw new Error('Playlist not found');
      }
      
      playlist.songs = playlist.songs.filter((id: string) => id !== songId);
      playlist.songCount = playlist.songs.length;
      
      return playlist;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error removing song from playlist:', err);
      throw err;
    }
  };

  // Delete playlist
  const deletePlaylist = async (playlistId: string) => {
    try {
      playlists.value = playlists.value.filter(p => p.id !== playlistId);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      error.value = errorMessage;
      console.error('Error deleting playlist:', err);
      throw err;
    }
  };

  // Computed properties for better performance
  const userPlaylists = computed(() => {
    return (userId: string) => playlists.value.filter(playlist => playlist.createdBy === userId);
  });
  
  const playlistsByLength = computed(() => {
    return [...playlists.value].sort((a, b) => b.songs.length - a.songs.length);
  });

  return {
    // State
    playlists,
    loading,
    error,
    
    // Computed
    userPlaylists,
    playlistsByLength,
    
    // Actions
    fetchPlaylists,
    createPlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
    deletePlaylist
  };
});