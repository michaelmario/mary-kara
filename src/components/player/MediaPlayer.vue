<template>
  <div class="media-player" :class="{ 'expanded': isExpanded }">
    <div class="player-container">
      <div class="visualizer-wrapper" v-if="isExpanded">
        <WebGLVisualizer :audioData="audioData" :isPlaying="isPlaying" />
      </div>
      
      <div class="player-controls">
        <div class="song-info">
          <div class="album-art">
            <img :src="currentSong.albumCover || 'https://via.placeholder.com/50'" alt="Album Cover" />
          </div>
          <div class="song-details">
            <h3 class="song-title">{{ currentSong.title || 'No song playing' }}</h3>
            <p class="song-artist">{{ currentSong.artist || 'Unknown artist' }}</p>
          </div>
        </div>
        
        <div class="playback-controls">
          <button @click="previous" class="control-button">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="19 20 9 12 19 4 19 20"></polygon>
              <line x1="5" y1="19" x2="5" y2="5"></line>
            </svg>
          </button>
          
          <button @click="togglePlay" class="play-button">
            <svg v-if="!isPlaying" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="6" y="4" width="4" height="16"></rect>
              <rect x="14" y="4" width="4" height="16"></rect>
            </svg>
          </button>
          
          <button @click="next" class="control-button">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="5 4 15 12 5 20 5 4"></polygon>
              <line x1="19" y1="5" x2="19" y2="19"></line>
            </svg>
          </button>
        </div>
        
        <div class="progress-container">
          <span class="time-elapsed">{{ formatTime(currentTime) }}</span>
          <div class="progress-bar-container">
            <div class="progress-bar-bg"></div>
            <div class="progress-bar" :style="{ width: `${progress}%` }"></div>
            <input 
              type="range" 
              min="0" 
              :max="duration" 
              step="0.1" 
              v-model="currentTime"
              @input="seek"
              class="progress-slider"
            />
          </div>
          <span class="time-total">{{ formatTime(duration) }}</span>
        </div>
        
        <div class="additional-controls">
          <button @click="toggleRepeat" class="control-button" :class="{ 'active': repeatMode !== 'off' }">
            <svg v-if="repeatMode === 'all'" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="17 1 21 5 17 9"></polyline>
              <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
              <polyline points="7 23 3 19 7 15"></polyline>
              <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
            </svg>
            <svg v-else-if="repeatMode === 'one'" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 2l4 4-4 4"></path>
              <path d="M3 11v-1a4 4 0 0 1 4-4h14"></path>
              <path d="M7 22l-4-4 4-4"></path>
              <path d="M21 13v1a4 4 0 0 1-4 4H3"></path>
              <text x="11" y="14" font-size="8" font-weight="bold" fill="currentColor">1</text>
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="17 1 21 5 17 9"></polyline>
              <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
              <polyline points="7 23 3 19 7 15"></polyline>
              <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
            </svg>
          </button>
          
          <button @click="toggleShuffle" class="control-button" :class="{ 'active': shuffle }">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="16 3 21 3 21 8"></polyline>
              <line x1="4" y1="20" x2="21" y2="3"></line>
              <polyline points="21 16 21 21 16 21"></polyline>
              <line x1="15" y1="15" x2="21" y2="21"></line>
              <line x1="4" y1="4" x2="9" y2="9"></line>
            </svg>
          </button>
          
          <button @click="toggleNormalization" class="control-button" :class="{ 'active': isNormalized }" title="ReplayGain">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2 12h6"></path>
              <path d="M14 12h8"></path>
              <circle cx="10" cy="12" r="2" :fill="isNormalized ? 'currentColor' : 'none'"></circle>
              <path d="M10 16a4 4 0 0 0 0-8"></path>
            </svg>
          </button>
          
          <div class="volume-control">
            <button @click="toggleMute" class="control-button">
              <svg v-if="volume > 0.5" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
              </svg>
              <svg v-else-if="volume > 0" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
              </svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <line x1="23" y1="9" x2="17" y2="15"></line>
                <line x1="17" y1="9" x2="23" y2="15"></line>
              </svg>
            </button>
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.01" 
              v-model="volume"
              @input="setVolume"
              class="volume-slider"
            />
          </div>
          
          <button @click="toggleExpand" class="control-button">
            <svg v-if="!isExpanded" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M15 3h6v6"></path>
              <path d="M9 21H3v-6"></path>
              <path d="M21 3l-7 7"></path>
              <path d="M3 21l7-7"></path>
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 14h6v6"></path>
              <path d="M20 10h-6V4"></path>
              <path d="M14 10l7-7"></path>
              <path d="M3 21l7-7"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>
    
    <!-- Hidden audio element -->
    <audio 
      ref="audio" 
      @timeupdate="updateProgress" 
      @loadedmetadata="loadMetadata"
      @ended="handleEnded"
    ></audio>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch, defineAsyncComponent } from 'vue';
import { useThemeStore } from '../../stores/theme';
import { createAudioPipeline } from '../../utils/replaygain';

// Lazy load the WebGLVisualizer component
const WebGLVisualizer = defineAsyncComponent(() => import('./WebGLVisualizer.vue'));

const themeStore = useThemeStore();

// Audio element reference
const audio = ref(null);
const audioElement = computed(() => audio.value);

// Audio context and nodes
const audioContext = ref(null);
const sourceNode = ref(null);
const gainNode = ref(null);

// Player state
const isPlaying = ref(false);
const isExpanded = ref(false);
const currentTime = ref(0);
const duration = ref(0);
const volume = ref(0.7);
const previousVolume = ref(0.7);
const repeatMode = ref('off'); // 'off', 'one', 'all'
const shuffle = ref(false);
const isNormalized = ref(true); // ReplayGain enabled by default

// Audio analysis for visualizer
const analyser = ref(null);
const audioData = ref({
  frequencyData: new Uint8Array(128),
  timeData: new Uint8Array(128)
});

// Current song info
const currentSong = ref({
  id: '1',
  title: 'Sample Song',
  artist: 'Sample Artist',
  album: 'Sample Album',
  albumCover: 'https://via.placeholder.com/300',
  src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
});

// Playlist
const playlist = ref([
  {
    id: '1',
    title: 'Sample Song 1',
    artist: 'Sample Artist',
    album: 'Sample Album',
    albumCover: 'https://via.placeholder.com/300',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
  },
  {
    id: '2',
    title: 'Sample Song 2',
    artist: 'Sample Artist',
    album: 'Sample Album',
    albumCover: 'https://via.placeholder.com/300',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
  },
  {
    id: '3',
    title: 'Sample Song 3',
    artist: 'Sample Artist',
    album: 'Sample Album',
    albumCover: 'https://via.placeholder.com/300',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
  }
]);

// Computed properties
const progress = computed(() => {
  if (duration.value === 0) return 0;
  return (currentTime.value / duration.value) * 100;
});

// Methods
const loadSong = async (song) => {
  currentSong.value = song;
  if (audio.value) {
    // Disconnect previous audio nodes if they exist
    if (sourceNode.value) {
      sourceNode.value.disconnect();
    }
    if (gainNode.value) {
      gainNode.value.disconnect();
    }
    
    // Set the new audio source
    audio.value.src = song.src;
    audio.value.load();
    
    // Initialize audio context if needed
    if (!audioContext.value) {
      audioContext.value = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    // Apply ReplayGain if enabled
    if (isNormalized.value) {
      try {
        // Create audio processing pipeline with volume normalization
        const { source, gainNode: newGainNode } = await createAudioPipeline(
          audio.value,
          audioContext.value
        );
        
        sourceNode.value = source;
        gainNode.value = newGainNode;
      } catch (error) {
        console.error('Error setting up ReplayGain:', error);
        // Fall back to direct playback without processing
        audio.value.volume = volume.value;
      }
    } else {
      // Direct playback without ReplayGain
      audio.value.volume = volume.value;
    }
    
    // Start playback if needed
    if (isPlaying.value) {
      audio.value.play();
    }
  }
};

const togglePlay = () => {
  if (audio.value) {
    if (isPlaying.value) {
      audio.value.pause();
    } else {
      audio.value.play();
    }
    isPlaying.value = !isPlaying.value;
  }
};

const previous = () => {
  const currentIndex = playlist.value.findIndex(song => song.id === currentSong.value.id);
  const newIndex = currentIndex <= 0 ? playlist.value.length - 1 : currentIndex - 1;
  loadSong(playlist.value[newIndex]);
};

const next = () => {
  const currentIndex = playlist.value.findIndex(song => song.id === currentSong.value.id);
  const newIndex = currentIndex >= playlist.value.length - 1 ? 0 : currentIndex + 1;
  loadSong(playlist.value[newIndex]);
};

const updateProgress = () => {
  if (audio.value) {
    currentTime.value = audio.value.currentTime;
  }
};

const loadMetadata = () => {
  if (audio.value) {
    duration.value = audio.value.duration;
  }
};

const seek = () => {
  if (audio.value) {
    audio.value.currentTime = currentTime.value;
  }
};

const setVolume = () => {
  if (gainNode.value && isNormalized.value) {
    // When using ReplayGain, adjust the gain node's volume
    gainNode.value.gain.value *= volume.value;
  } else if (audio.value) {
    // Direct volume control when not using ReplayGain
    audio.value.volume = volume.value;
  }
  
  previousVolume.value = volume.value > 0 ? volume.value : previousVolume.value;
};

const toggleMute = () => {
  if (audio.value) {
    if (volume.value > 0) {
      previousVolume.value = volume.value;
      volume.value = 0;
    } else {
      volume.value = previousVolume.value;
    }
    audio.value.volume = volume.value;
  }
};

const toggleRepeat = () => {
  if (repeatMode.value === 'off') {
    repeatMode.value = 'all';
  } else if (repeatMode.value === 'all') {
    repeatMode.value = 'one';
  } else {
    repeatMode.value = 'off';
  }
  
  if (audio.value) {
    audio.value.loop = repeatMode.value === 'one';
  }
};

const toggleShuffle = () => {
  shuffle.value = !shuffle.value;
};

const toggleExpand = () => {
  isExpanded.value = !isExpanded.value;
};

const toggleNormalization = async () => {
  isNormalized.value = !isNormalized.value;
  
  // Reload current song with new normalization setting
  if (currentSong.value) {
    await loadSong(currentSong.value);
    
    // Resume playback if it was playing
    if (isPlaying.value) {
      audio.value.play();
    }
  }
};

const handleEnded = () => {
  if (repeatMode.value === 'one') {
    // Song will automatically repeat due to audio.loop
    return;
  } else if (repeatMode.value === 'all') {
    next();
  } else if (shuffle.value) {
    // Play random song
    const randomIndex = Math.floor(Math.random() * playlist.value.length);
    loadSong(playlist.value[randomIndex]);
  } else {
    // Play next song or stop if it's the last one
    const currentIndex = playlist.value.findIndex(song => song.id === currentSong.value.id);
    if (currentIndex < playlist.value.length - 1) {
      next();
    } else {
      isPlaying.value = false;
    }
  }
};

const formatTime = (seconds) => {
  if (isNaN(seconds) || seconds === Infinity) return '0:00';
  
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

// Lifecycle hooks
onMounted(() => {
  if (audio.value) {
    audio.value.volume = volume.value;
    
    // Load the first song
    loadSong(currentSong.value);
    
    // Set up audio analysis for visualizer
    setupAudioAnalysis();
  }
});

// Set up audio analysis for the visualizer
const setupAudioAnalysis = () => {
  try {
    // Create audio context
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const audioCtx = new AudioContext();
    
    // Create analyzer node
    analyser.value = audioCtx.createAnalyser();
    analyser.value.fftSize = 256;
    
    // Connect audio element to analyzer
    if (audioElement.value) {
      const source = audioCtx.createMediaElementSource(audioElement.value);
      source.connect(analyser.value);
      analyser.value.connect(audioCtx.destination);
      
      // Start analysis loop
      analyzeAudio();
    }
  } catch (error) {
    console.error('Error setting up audio analysis:', error);
  }
};

// Analyze audio data for visualizer
const analyzeAudio = () => {
  if (!analyser.value) return;
  
  // Update function
  const updateData = () => {
    if (analyser.value && isPlaying.value) {
      analyser.value.getByteFrequencyData(audioData.value.frequencyData);
      analyser.value.getByteTimeDomainData(audioData.value.timeData);
    }
    
    requestAnimationFrame(updateData);
  };
  
  // Start update loop
  updateData();
};

onBeforeUnmount(() => {
  if (audio.value && isPlaying.value) {
    audio.value.pause();
  }
});
</script>

<style scoped>
.media-player {
  width: 100%;
  background-color: var(--card-bg);
  border-radius: var(--border-radius);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: all 0.3s ease;
  border: 1px solid var(--border-color);
}

.media-player.expanded {
  height: 500px;
}

.player-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.visualizer-wrapper {
  flex: 1;
  min-height: 300px;
  background-color: #000;
}

.player-controls {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.song-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.album-art {
  width: 50px;
  height: 50px;
  border-radius: var(--border-radius);
  overflow: hidden;
}

.album-art img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.song-details {
  flex: 1;
}

.song-title {
  margin: 0;
  font-size: 1rem;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.song-artist {
  margin: 0.25rem 0 0 0;
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.playback-controls {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1.5rem;
}

.control-button {
  background: none;
  border: none;
  color: var(--text);
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  touch-action: manipulation;
}

@media (max-width: 768px) {
  .control-button {
    padding: 0.7rem;
    min-width: 44px;
    min-height: 44px;
  }
}

.control-button:hover {
  color: var(--text-primary);
  background-color: var(--surface-variant);
}

.control-button.active {
  color: var(--accent-primary);
}

.play-button {
  background-color: var(--accent-primary);
  color: white;
  border: none;
  border-radius: 50%;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.play-button:hover {
  background-color: var(--accent-secondary);
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(var(--accent-primary-rgb), 0.3);
}

.progress-container {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.time-elapsed, .time-total {
  font-size: 0.75rem;
  color: var(--text-secondary);
  min-width: 40px;
}

.progress-bar-container {
  flex: 1;
  height: 4px;
  position: relative;
  cursor: pointer;
}

.progress-bar-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: var(--surface-variant);
  border-radius: 2px;
}

.progress-bar {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background-color: var(--accent-primary);
  border-radius: 2px;
  transition: width 0.1s linear;
}

.progress-slider {
  position: absolute;
  top: -8px;
  left: 0;
  width: 100%;
  height: 20px;
  opacity: 0;
  cursor: pointer;
  z-index: 2;
}

.additional-controls {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 1rem;
}

.volume-control {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.volume-slider {
  width: 80px;
  height: 4px;
  -webkit-appearance: none;
  appearance: none;
  background-color: var(--surface-variant);
  border-radius: 2px;
  outline: none;
}

.volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: var(--accent-primary);
  cursor: pointer;
}

.volume-slider::-moz-range-thumb {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: var(--accent-primary);
  cursor: pointer;
  border: none;
}

@media (max-width: 768px) {
  .additional-controls {
    justify-content: space-between;
  }
  
  .volume-control {
    display: none;
  }
}
</style>