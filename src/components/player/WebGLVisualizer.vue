<template>
  <div class="webgl-visualizer">
    <canvas ref="canvas" class="visualizer-canvas"></canvas>
    <div class="visualizer-controls">
      <button @click="changePreset(-1)" class="preset-button">
        <span class="icon">&#8592;</span>
      </button>
      <span class="preset-name">{{ currentPresetName }}</span>
      <button @click="changePreset(1)" class="preset-button">
        <span class="icon">&#8594;</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue';

const props = defineProps({
  audioData: {
    type: Object,
    default: () => ({ frequencyData: new Uint8Array(128), timeData: new Uint8Array(128) })
  },
  isPlaying: {
    type: Boolean,
    default: false
  }
});

const canvas = ref(null);
let gl = null;
let animationFrameId = null;
let program = null;
let vertexBuffer = null;
let timeUniformLocation = null;
let resolutionUniformLocation = null;
let audioDataUniformLocation = null;
let presetUniformLocation = null;

const presets = [
  { name: 'Cosmic Waves', value: 0 },
  { name: 'Neon Pulse', value: 1 },
  { name: 'Fractal Dream', value: 2 },
  { name: 'Aurora', value: 3 },
  { name: 'Starfield', value: 4 }
];

const currentPresetIndex = ref(0);
const currentPresetName = ref(presets[0].name);

// Vertex shader - simple pass-through
const vertexShaderSource = `
  attribute vec2 a_position;
  varying vec2 v_texCoord;
  
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
    v_texCoord = a_position * 0.5 + 0.5;
  }
`;

// Fragment shader with MilkDrop-style effects
const fragmentShaderSource = `
  precision mediump float;
  
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform float u_audioData[128];
  uniform int u_preset;
  
  varying vec2 v_texCoord;
  
  // Utility functions
  float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
  }
  
  vec3 hsv2rgb(vec3 c) {
    vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
    vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
    return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
  }
  
  // Get audio reactivity
  float getAudioLevel() {
    float sum = 0.0;
    for(int i = 0; i < 128; i++) {
      sum += u_audioData[i];
    }
    return sum / 128.0 / 255.0;
  }
  
  float getAudioLevelRange(int start, int end) {
    float sum = 0.0;
    for(int i = 0; i < 128; i++) {
      if(i >= start && i <= end) {
        sum += u_audioData[i];
      }
    }
    return sum / float(end - start + 1) / 255.0;
  }
  
  // Cosmic Waves preset
  vec4 cosmicWaves(vec2 uv) {
    float bassLevel = getAudioLevelRange(0, 20) * 2.0;
    float midLevel = getAudioLevelRange(21, 60);
    float highLevel = getAudioLevelRange(61, 127) * 0.5;
    
    vec2 p = uv * 2.0 - 1.0;
    p.x *= u_resolution.x / u_resolution.y;
    
    float time = u_time * 0.1;
    float intensity = bassLevel * 2.0 + 0.2;
    
    for(float i = 1.0; i < 5.0; i++) {
      p.x += intensity * sin(p.y * i * 0.8 + time) / i;
      p.y += intensity * cos(p.x * i * 0.8 + time) / i;
    }
    
    vec3 col = vec3(0.0);
    col += 0.5 + 0.5 * sin(p.x * 10.0 + time);
    col += 0.5 + 0.5 * cos(p.y * 10.0 + time);
    col = hsv2rgb(vec3(col.r * 0.1 + time * 0.05, 0.8, col.b * bassLevel + 0.4));
    
    return vec4(col, 1.0);
  }
  
  // Neon Pulse preset
  vec4 neonPulse(vec2 uv) {
    float audioLevel = getAudioLevel() * 2.0;
    vec2 p = uv * 2.0 - 1.0;
    p.x *= u_resolution.x / u_resolution.y;
    
    float time = u_time * 0.2;
    float dist = length(p);
    float ring = abs(dist - (0.5 + audioLevel * 0.2)) - 0.01;
    ring = smoothstep(0.01, 0.0, ring);
    
    float angle = atan(p.y, p.x);
    float ringColor = (sin(angle * 8.0 + time * 5.0) + 1.0) * 0.5;
    
    vec3 col = hsv2rgb(vec3(ringColor, 0.9, 1.0)) * ring;
    
    // Add background glow
    col += hsv2rgb(vec3(time * 0.1, 0.8, 0.2)) * (1.0 - dist);
    
    return vec4(col, 1.0);
  }
  
  // Fractal Dream preset
  vec4 fractalDream(vec2 uv) {
    float audioLevel = getAudioLevel();
    float highLevel = getAudioLevelRange(80, 127) * 2.0;
    
    vec2 p = uv * 2.0 - 1.0;
    p.x *= u_resolution.x / u_resolution.y;
    
    float time = u_time * 0.1;
    vec2 z = p;
    vec2 c = vec2(sin(time * 0.3) * 0.4, cos(time * 0.4) * 0.4);
    
    float brightness = 0.0;
    float hue = 0.0;
    
    for(int i = 0; i < 8; i++) {
      // z = z² + c (complex number math)
      float x = z.x * z.x - z.y * z.y + c.x + audioLevel * 0.2;
      float y = 2.0 * z.x * z.y + c.y;
      
      z = vec2(x, y);
      
      brightness += 1.0 / (dot(z, z) + 0.5);
      hue += float(i) / 8.0;
    }
    
    brightness = clamp(brightness * 0.04, 0.0, 1.0);
    hue = mod(hue * 0.2 + time * 0.1, 1.0);
    
    vec3 col = hsv2rgb(vec3(hue, 0.8, brightness * (1.0 + highLevel)));
    
    return vec4(col, 1.0);
  }
  
  // Aurora preset
  vec4 aurora(vec2 uv) {
    float midLevel = getAudioLevelRange(30, 80);
    
    vec2 p = uv * 2.0 - 1.0;
    p.x *= u_resolution.x / u_resolution.y;
    
    float time = u_time * 0.1;
    
    float aurora = 0.0;
    for(int i = 0; i < 5; i++) {
      float fi = float(i) / 5.0;
      float speed = 0.2 + fi * 0.2;
      float intensity = 1.0 - fi * 0.8;
      
      aurora += abs(0.1 / (p.y + 0.1 + 
        sin(p.x * 5.0 + time * speed + fi * 5.0) * 0.1 * (midLevel + 0.5) * intensity));
    }
    
    vec3 col = hsv2rgb(vec3(
      mod(p.x * 0.2 + time * 0.05, 1.0),
      0.8,
      aurora * 0.15
    ));
    
    // Add stars
    float stars = pow(random(uv + time * 0.01), 20.0) * 2.0;
    col += vec3(stars);
    
    return vec4(col, 1.0);
  }
  
  // Starfield preset
  vec4 starfield(vec2 uv) {
    float bassLevel = getAudioLevelRange(0, 30);
    
    vec2 p = uv * 2.0 - 1.0;
    p.x *= u_resolution.x / u_resolution.y;
    
    float time = u_time * 0.1;
    
    // Starfield
    vec3 col = vec3(0.0);
    for(int i = 0; i < 3; i++) {
      float fi = float(i) + 1.0;
      float speed = 0.1 * fi;
      float scale = 100.0 * fi;
      
      vec2 grid = fract(p * scale + time * speed * vec2(1.0, 0.5));
      float size = 0.02 + bassLevel * 0.05;
      
      float star = 1.0 - smoothstep(size * (0.8 + bassLevel * 0.5), size * (1.2 + bassLevel * 0.5), 
                                   length(grid - 0.5));
      
      col += star * hsv2rgb(vec3(time * 0.05 + fi * 0.2, 0.5, 1.0));
    }
    
    // Add nebula
    float nebula = fbm(p * 3.0 + time * 0.1) * 0.5;
    col += hsv2rgb(vec3(time * 0.02 + uv.x * 0.2, 0.8, nebula * bassLevel));
    
    return vec4(col, 1.0);
  }
  
  // Fractal Brownian Motion for the starfield preset
  float fbm(vec2 p) {
    float f = 0.0;
    float amp = 0.5;
    for(int i = 0; i < 6; i++) {
      f += amp * noise(p);
      p *= 2.0;
      amp *= 0.5;
    }
    return f;
  }
  
  // Simple noise function
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    
    float a = random(i);
    float b = random(i + vec2(1.0, 0.0));
    float c = random(i + vec2(0.0, 1.0));
    float d = random(i + vec2(1.0, 1.0));
    
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }
  
  void main() {
    vec4 color;
    
    if(u_preset == 0) {
      color = cosmicWaves(v_texCoord);
    } else if(u_preset == 1) {
      color = neonPulse(v_texCoord);
    } else if(u_preset == 2) {
      color = fractalDream(v_texCoord);
    } else if(u_preset == 3) {
      color = aurora(v_texCoord);
    } else if(u_preset == 4) {
      color = starfield(v_texCoord);
    } else {
      color = cosmicWaves(v_texCoord);
    }
    
    gl_FragColor = color;
  }
`;

// Change visualization preset
function changePreset(direction) {
  currentPresetIndex.value = (currentPresetIndex.value + direction + presets.length) % presets.length;
  currentPresetName.value = presets[currentPresetIndex.value].name;
}

// Initialize WebGL
function initWebGL() {
  const canvasElement = canvas.value;
  gl = canvasElement.getContext('webgl');
  
  if (!gl) {
    console.error('WebGL not supported');
    return;
  }
  
  // Create shaders
  const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
  const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
  
  // Create program
  program = createProgram(gl, vertexShader, fragmentShader);
  
  // Create vertex buffer (a rectangle covering the entire canvas)
  const positions = [
    -1, -1,
     1, -1,
    -1,  1,
     1,  1
  ];
  
  vertexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
  
  // Get uniform locations
  timeUniformLocation = gl.getUniformLocation(program, 'u_time');
  resolutionUniformLocation = gl.getUniformLocation(program, 'u_resolution');
  audioDataUniformLocation = gl.getUniformLocation(program, 'u_audioData');
  presetUniformLocation = gl.getUniformLocation(program, 'u_preset');
  
  // Start animation
  resizeCanvas();
  animate(0);
}

// Create shader helper
function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('Shader compilation error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  
  return shader;
}

// Create program helper
function createProgram(gl, vertexShader, fragmentShader) {
  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Program linking error:', gl.getProgramInfoLog(program));
    return null;
  }
  
  return program;
}

// Animation loop
function animate(time) {
  if (!gl) return;
  
  // Clear canvas
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  
  // Use our shader program
  gl.useProgram(program);
  
  // Set up attributes
  const positionAttributeLocation = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(positionAttributeLocation);
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0);
  
  // Set uniforms
  gl.uniform1f(timeUniformLocation, time * 0.001);
  gl.uniform2f(resolutionUniformLocation, canvas.value.width, canvas.value.height);
  gl.uniform1i(presetUniformLocation, presets[currentPresetIndex.value].value);
  
  // Set audio data
  gl.uniform1fv(audioDataUniformLocation, props.audioData.frequencyData);
  
  // Draw
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  
  // Request next frame
  animationFrameId = requestAnimationFrame(animate);
}

// Handle canvas resize
function resizeCanvas() {
  if (!canvas.value) return;
  
  const canvasElement = canvas.value;
  const rect = canvasElement.parentElement.getBoundingClientRect();
  
  canvasElement.width = rect.width;
  canvasElement.height = rect.height;
  
  if (gl) {
    gl.viewport(0, 0, canvasElement.width, canvasElement.height);
  }
}

// Lifecycle hooks
onMounted(() => {
  window.addEventListener('resize', resizeCanvas);
  initWebGL();
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeCanvas);
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
  }
});

// Watch for changes in isPlaying
watch(() => props.isPlaying, (newValue) => {
  if (newValue && !animationFrameId) {
    animate(0);
  } else if (!newValue && animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
});
</script>

<style scoped>
.webgl-visualizer {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 8px;
  background-color: #000;
}

.visualizer-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.visualizer-controls {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  background-color: rgba(0, 0, 0, 0.5);
  padding: 8px 16px;
  border-radius: 20px;
  z-index: 10;
}

@media (max-width: 768px) {
  .webgl-visualizer {
    min-height: 200px;
  }
  
  .visualizer-controls {
    bottom: 0.5rem;
    right: 0.5rem;
  }
  
  .preset-name {
    font-size: 0.8rem;
  }
}

.preset-button {
  background: none;
  border: none;
  color: white;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 4px 8px;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.preset-button:hover {
  opacity: 1;
}

.preset-name {
  color: white;
  margin: 0 12px;
  font-size: 0.9rem;
  font-weight: 500;
}
</style>