<template>
  <div class="visualizer-container">
    <canvas ref="canvas" class="visualizer-canvas"></canvas>
    <div class="visualizer-controls">
      <button @click="togglePause" class="control-button">
        <svg v-if="!isPaused" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="6" y="4" width="4" height="16"></rect>
          <rect x="14" y="4" width="4" height="16"></rect>
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="5 3 19 12 5 21 5 3"></polygon>
        </svg>
      </button>
      <button @click="changePreset" class="control-button">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
      </button>
      <div class="preset-selector">
         <select v-model="currentPresetIndex">
           <option v-for="(preset, index) in presets" :key="index" :value="index">
             {{ preset.name }}
           </option>
         </select>
       </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue';
import { useThemeStore } from '../../stores/theme';

const props = defineProps({
  audioElement: {
    type: Object,
    required: true
  },
  isPlaying: {
    type: Boolean,
    default: false
  }
});

const themeStore = useThemeStore();
const canvas = ref(null);
const isPaused = ref(false);
const currentPresetIndex = ref(0);

// WebGL variables
let gl = null;
let program = null;
let audioContext = null;
let analyser = null;
let dataArray = null;
let source = null;
let animationFrameId = null;
let time = 0;
let vertexBuffer = null;
let beatDetected = false;
let beatEnergy = 0;
let lastBeatTime = 0;
let energyHistory = [];
let presets = [
  { name: 'Classic', speed: 1.0, colorIntensity: 1.0, particleCount: 1.0, warpFactor: 0.0, feedbackFactor: 0.0, kaleidoscope: 0 },
  { name: 'Psychedelic', speed: 1.5, colorIntensity: 1.5, particleCount: 1.2, warpFactor: 0.3, feedbackFactor: 0.2, kaleidoscope: 0 },
  { name: 'Chill', speed: 0.7, colorIntensity: 0.8, particleCount: 0.8, warpFactor: 0.1, feedbackFactor: 0.1, kaleidoscope: 0 },
  { name: 'Energetic', speed: 2.0, colorIntensity: 1.2, particleCount: 1.5, warpFactor: 0.2, feedbackFactor: 0.0, kaleidoscope: 0 },
  { name: 'MilkDrop Classic', speed: 1.2, colorIntensity: 1.3, particleCount: 1.0, warpFactor: 0.4, feedbackFactor: 0.3, kaleidoscope: 0 },
  { name: 'Kaleidoscope', speed: 1.0, colorIntensity: 1.2, particleCount: 0.9, warpFactor: 0.2, feedbackFactor: 0.1, kaleidoscope: 6 },
  { name: 'Liquid', speed: 0.8, colorIntensity: 1.1, particleCount: 0.7, warpFactor: 0.5, feedbackFactor: 0.4, kaleidoscope: 0 },
  { name: 'Hyperspace', speed: 2.5, colorIntensity: 1.4, particleCount: 1.8, warpFactor: 0.6, feedbackFactor: 0.2, kaleidoscope: 0 },
  { name: 'Neon Waves', speed: 1.2, colorIntensity: 1.5, particleCount: 1.2, warpFactor: 0.4, feedbackFactor: 0.3, kaleidoscope: 0 },
  { name: 'Fractal Flow', speed: 0.9, colorIntensity: 1.3, particleCount: 1.5, warpFactor: 0.7, feedbackFactor: 0.5, kaleidoscope: 3 },
  { name: 'Cosmic Pulse', speed: 1.8, colorIntensity: 1.6, particleCount: 2.0, warpFactor: 0.8, feedbackFactor: 0.4, kaleidoscope: 0 },
  { name: 'Retro Synth', speed: 1.5, colorIntensity: 1.2, particleCount: 1.3, warpFactor: 0.2, feedbackFactor: 0.1, kaleidoscope: 0 }
];

// Vertex shader source
const vertexShaderSource = `
  attribute vec2 position;
  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

// Fragment shader source - Enhanced MilkDrop style
const fragmentShaderSource = `
  precision mediump float;
  
  uniform float time;
  uniform vec2 resolution;
  uniform float audioData[64];
  uniform float bassLevel;
  uniform float midLevel;
  uniform float trebleLevel;
  uniform vec3 themeColor;
  uniform float speed;
  uniform float colorIntensity;
  uniform float particleCount;
  uniform float warpFactor;
  uniform float feedbackFactor;
  uniform int kaleidoscope;
  
  #define PI 3.14159265359
  #define TWO_PI 6.28318530718
  
  float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
  }
  
  vec2 rotate(vec2 p, float angle) {
    float s = sin(angle);
    float c = cos(angle);
    return vec2(p.x * c - p.y * s, p.x * s + p.y * c);
  }
  
  // Rotate a 2D vector by an angle
  vec2 rotate(vec2 uv, float angle) {
    float s = sin(angle);
    float c = cos(angle);
    return vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c);
  }
  
  // Apply kaleidoscope effect
  vec2 applyKaleidoscope(vec2 uv, int segments) {
    if (segments <= 0) return uv;
    
    float angle = atan(uv.y, uv.x);
    float radius = length(uv);
    
    float segmentAngle = PI * 2.0 / float(segments);
    angle = mod(angle, segmentAngle);
    if (mod(floor(angle / segmentAngle), 2.0) == 1.0) {
      angle = segmentAngle - angle;
    }
    
    return vec2(cos(angle), sin(angle)) * radius;
  }
  
  // Apply warp effect
  vec2 applyWarp(vec2 uv, float time, float bass, float mid) {
    vec2 warpedUV = uv;
    
    // Apply sine wave distortion
    warpedUV.x += sin(uv.y * 4.0 + time * speed) * warpFactor * 0.1;
    warpedUV.y += sin(uv.x * 4.0 + time * speed * 0.7) * warpFactor * 0.1;
    
    // Add audio reactivity
    warpedUV += sin(uv.x * 10.0 + uv.y * 10.0 + time) * bass * warpFactor * 0.05;
    warpedUV += cos(uv.x * 8.0 - uv.y * 8.0 + time * 0.5) * mid * warpFactor * 0.05;
    
    return warpedUV;
  }
  
  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * resolution.xy) / min(resolution.y, resolution.x);
    
    // Apply kaleidoscope effect
    uv = applyKaleidoscope(uv, kaleidoscope);
    
    // Apply warp effect
    if (warpFactor > 0.0) {
      uv = applyWarp(uv, time, bassLevel, midLevel);
    }
    
    // Audio reactive variables
    float bass = bassLevel * 0.5;
    float mid = midLevel * 0.3;
    float treble = trebleLevel * 0.2;
    
    // Base color from theme
    vec3 color = themeColor;
    
    // Initialize final color
    vec3 finalColor = vec3(0.0);
    
    // MilkDrop-style waveform
    for (int i = 0; i < 64; i++) {
      if (i >= 64) break; // Avoid loop issues
      
      float audioValue = audioData[i] * 2.0;
      float index = float(i) / 64.0;
      
      // Create multiple layers of particles
      for (int j = 0; j < 3; j++) {
        float layerOffset = float(j) * 0.1;
        
        // Particle position
        float angle = index * PI * 2.0 + time * speed * (0.1 + layerOffset);
        float radius = 0.2 + audioValue * (0.3 + bass * 0.5) + layerOffset;
        
        // Add some variation based on audio
        radius += sin(time * speed * 0.5 + index * 10.0) * mid * 0.1;
        
        // Calculate particle position
        vec2 particlePos = vec2(
          cos(angle) * radius,
          sin(angle) * radius
        );
        
        // Rotate based on time and audio
        particlePos = rotate(particlePos, time * speed * 0.1 + bass * PI);
        
        // Distance from current pixel to particle
        float dist = length(uv - particlePos);
        
        // Particle size based on audio and preset
        float particleSize = 0.02 * (1.0 + audioValue) * particleCount;
        
        // Particle brightness
        float brightness = smoothstep(particleSize, 0.0, dist);
        
        // Particle color variation
        vec3 particleColor = color + vec3(
          sin(index * PI * 2.0 + time * speed) * colorIntensity,
          cos(index * PI * 2.0 + time * speed * 0.7) * colorIntensity,
          sin(index * PI * 4.0 + time * speed * 0.5) * colorIntensity
        );
        
        // Add particle to final color
        finalColor += brightness * particleColor * (1.0 + audioValue);
      }
    }
    
    // Add a subtle background glow
    float backgroundGlow = (bass + mid) * 0.2;
    finalColor += themeColor * backgroundGlow;
    
    // Add some subtle noise
    finalColor += random(uv + time * 0.01) * 0.05;
    
    // Apply feedback effect (MilkDrop style)
    if (feedbackFactor > 0.0) {
      vec2 feedbackUV = uv * (0.99 - feedbackFactor * 0.05);
      feedbackUV = rotate(feedbackUV, bass * 0.01);
      feedbackUV += vec2(sin(time * 0.1) * 0.01, cos(time * 0.1) * 0.01);
      
      // This would normally sample from the previous frame
      // Since we can't do that in this shader, we'll simulate it
      vec3 feedbackColor = mix(
        finalColor,
        themeColor * (0.5 + 0.5 * sin(length(feedbackUV) * 10.0 - time)),
        0.5
      );
      
      finalColor = mix(finalColor, feedbackColor, feedbackFactor * 0.3);
    }
    
    // Output final color
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

// Initialize WebGL
const initWebGL = () => {
  const canvasElement = canvas.value;
  gl = canvasElement.getContext('webgl2');
  
  if (!gl) {
    console.error('WebGL2 not supported');
    return false;
  }
  
  // Create shader program
  const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
  const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
  program = createProgram(gl, vertexShader, fragmentShader);
  
  // Create a buffer for the vertices
  vertexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  
  // Define a full-screen quad (two triangles)
  const vertices = new Float32Array([
    -1.0, -1.0,
     1.0, -1.0,
    -1.0,  1.0,
    -1.0,  1.0,
     1.0, -1.0,
     1.0,  1.0
  ]);
  
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  
  // Initialize audio separately
  initAudio();
  
  return true;
};

// Initialize Audio Analysis
const initAudio = () => {
  try {
    // Create audio context if it doesn't exist
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    // Create analyzer node if it doesn't exist
    if (!analyser) {
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 128; // Must be power of 2
      
      // Create data array for frequency data
      dataArray = new Uint8Array(analyser.frequencyBinCount);
    }
    
    // Connect audio element to analyzer if it exists and isn't already connected
    if (props.audioElement && !source) {
      // Resume audio context if it's suspended
      if (audioContext.state === 'suspended') {
        audioContext.resume();
      }
      
      try {
        source = audioContext.createMediaElementSource(props.audioElement);
        source.connect(analyser);
        analyser.connect(audioContext.destination);
        console.log('Audio element connected to visualizer successfully');
      } catch (err) {
        console.warn('Could not connect to audio element, may already be connected:', err);
      }
    }
  } catch (error) {
    console.error('Error initializing audio analysis:', error);
  }
};

// Helper function to create a shader
const createShader = (gl, type, source) => {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('Shader compilation error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  
  return shader;
};

// Helper function to create a program
const createProgram = (gl, vertexShader, fragmentShader) => {
  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Program linking error:', gl.getProgramInfoLog(program));
    return null;
  }
  
  return program;
};

// Resize canvas to match display size
const resizeCanvas = () => {
  if (!canvas.value || !gl) return;
  
  const displayWidth = canvas.value.clientWidth;
  const displayHeight = canvas.value.clientHeight;
  
  if (canvas.value.width !== displayWidth || canvas.value.height !== displayHeight) {
    canvas.value.width = displayWidth;
    canvas.value.height = displayHeight;
    gl.viewport(0, 0, displayWidth, displayHeight);
  }
};

// Convert theme color to RGB values for shader
const getThemeColorRGB = () => {
  const themeColor = themeStore.currentTheme.accentPrimary || '#6200ea';
  
  // Convert hex to RGB
  const hex = themeColor.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;
  
  return [r, g, b];
};

// Detect beats for more responsive visuals
const detectBeat = (normalizedData) => {
  // Calculate current energy in the bass range
  const bassRange = normalizedData.slice(0, 8);
  const currentEnergy = bassRange.reduce((sum, val) => sum + val, 0) / bassRange.length;
  
  // Keep a history of energy values
  energyHistory.push(currentEnergy);
  if (energyHistory.length > 30) {
    energyHistory.shift();
  }
  
  // Calculate average energy
  const avgEnergy = energyHistory.reduce((sum, val) => sum + val, 0) / energyHistory.length;
  
  // Beat detection threshold
  const threshold = avgEnergy * 1.5;
  const minTimeBetweenBeats = 0.2; // seconds
  const currentTime = performance.now() / 1000;
  
  // Detect beat
  if (currentEnergy > threshold && currentTime - lastBeatTime > minTimeBetweenBeats) {
    beatDetected = true;
    beatEnergy = currentEnergy;
    lastBeatTime = currentTime;
    return true;
  } else {
    // Beat decay
    beatDetected = false;
    beatEnergy *= 0.95;
    return false;
  }
};

// Animation loop
const render = () => {
  if (!gl || !program) {
    animationFrameId = requestAnimationFrame(render);
    return;
  }
  
  // Update time only if not paused
  if (!isPaused.value) {
    time += 0.01 * presets[currentPreset.value].speed;
  }
  
  // Get current audio data if available
  let normalizedData = new Array(64).fill(0);
  let bassLevel = 0;
  let midLevel = 0;
  let trebleLevel = 0;
  
  if (analyser && dataArray) {
    analyser.getByteFrequencyData(dataArray);
    
    // Normalize audio data to 0-1 range
    normalizedData = Array.from(dataArray).map(value => value / 255);
    
    // Calculate frequency bands (bass, mid, treble)
    bassLevel = normalizedData.slice(0, 8).reduce((sum, val) => sum + val, 0) / 8;
    midLevel = normalizedData.slice(8, 24).reduce((sum, val) => sum + val, 0) / 16;
    trebleLevel = normalizedData.slice(24, 64).reduce((sum, val) => sum + val, 0) / 40;
    
    // Detect beats for more responsive visuals
    detectBeat(normalizedData);
  }
  
  // Apply beat boost to bass level if beat detected
  const effectiveBassLevel = beatDetected ? bassLevel * 1.5 : bassLevel;
  
  // Resize canvas if needed
  resizeCanvas();
  
  // Clear canvas
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  
  // Use our shader program
  gl.useProgram(program);
  
  // Set up vertex attributes
  const positionAttributeLocation = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(positionAttributeLocation);
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0);
  
  // Set uniforms
  const timeLocation = gl.getUniformLocation(program, 'time');
  const resolutionLocation = gl.getUniformLocation(program, 'resolution');
  const audioDataLocation = gl.getUniformLocation(program, 'audioData');
  const bassLevelLocation = gl.getUniformLocation(program, 'bassLevel');
  const midLevelLocation = gl.getUniformLocation(program, 'midLevel');
  const trebleLevelLocation = gl.getUniformLocation(program, 'trebleLevel');
  const themeColorLocation = gl.getUniformLocation(program, 'themeColor');
  const speedLocation = gl.getUniformLocation(program, 'speed');
  const colorIntensityLocation = gl.getUniformLocation(program, 'colorIntensity');
  const particleCountLocation = gl.getUniformLocation(program, 'particleCount');
  const warpFactorLocation = gl.getUniformLocation(program, 'warpFactor');
  const feedbackFactorLocation = gl.getUniformLocation(program, 'feedbackFactor');
  const kaleidoscopeLocation = gl.getUniformLocation(program, 'kaleidoscope');
  
  gl.uniform1f(timeLocation, time);
  gl.uniform2f(resolutionLocation, canvas.value.width, canvas.value.height);
  gl.uniform1fv(audioDataLocation, normalizedData);
  gl.uniform1f(bassLevelLocation, effectiveBassLevel);
  gl.uniform1f(midLevelLocation, midLevel);
  gl.uniform1f(trebleLevelLocation, trebleLevel);
  gl.uniform3fv(themeColorLocation, getThemeColorRGB());
  gl.uniform1f(speedLocation, presets[currentPresetIndex.value].speed);
    gl.uniform1f(colorIntensityLocation, presets[currentPresetIndex.value].colorIntensity);
    gl.uniform1f(particleCountLocation, presets[currentPresetIndex.value].particleCount);
    gl.uniform1f(warpFactorLocation, presets[currentPresetIndex.value].warpFactor);
    gl.uniform1f(feedbackFactorLocation, presets[currentPresetIndex.value].feedbackFactor);
    gl.uniform1i(kaleidoscopeLocation, presets[currentPresetIndex.value].kaleidoscope);
  
  // Draw the triangles
  gl.drawArrays(gl.TRIANGLES, 0, 6);
  
  // Continue animation loop
  animationFrameId = requestAnimationFrame(render);
};

// Toggle pause state
const togglePause = () => {
  isPaused.value = !isPaused.value;
};

// Change visualization preset
const changePreset = () => {
  currentPreset.value = (currentPreset.value + 1) % presets.length;
};

// Watch for theme changes
watch(() => themeStore.currentTheme, () => {
  // Theme color will be updated on next render frame
}, { deep: true });

// Initialize on mount
onMounted(() => {
  if (initWebGL()) {
    // Start animation loop
    render();
    
    // Add resize listener
    window.addEventListener('resize', resizeCanvas);
  }
});

// Clean up on unmount
onBeforeUnmount(() => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
  }
  
  if (audioContext) {
    // Disconnect audio nodes
    if (source) {
      source.disconnect();
    }
    if (analyser) {
      analyser.disconnect();
    }
    
    // Close audio context
    if (audioContext.state !== 'closed') {
      audioContext.close();
    }
  }
  
  // Remove resize listener
  window.removeEventListener('resize', resizeCanvas);
});

// Watch for changes in the isPlaying prop
watch(() => props.isPlaying, (newValue) => {
  isPaused.value = !newValue;
  
  // Resume animation if playing
  if (newValue && !animationFrameId) {
    render();
  }
  
  // Resume audio context if it's suspended
  if (newValue && audioContext && audioContext.state === 'suspended') {
    audioContext.resume();
  }
});
</script>

<style scoped>
.visualizer-container {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 300px;
  overflow: hidden;
  border-radius: var(--border-radius);
  background-color: #000;
}

.visualizer-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.visualizer-controls {
  position: absolute;
  bottom: 1rem;
  right: 1rem;
  display: flex;
  gap: 0.5rem;
  z-index: 10;
}

.preset-selector {
  margin-left: 10px;
}

.preset-selector select {
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  padding: 5px 10px;
  font-size: 14px;
  cursor: pointer;
}

.control-button {
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.control-button:hover {
  background-color: rgba(0, 0, 0, 0.7);
  transform: scale(1.1);
}
</style>