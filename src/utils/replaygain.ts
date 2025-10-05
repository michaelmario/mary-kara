/**
 * ReplayGain implementation for volume normalization
 * This utility helps normalize volume levels across different tracks
 */

// Default target level for normalization (in dB)
const TARGET_LEVEL = -14;

/**
 * Analyzes audio data to determine its volume level
 * @param audioBuffer - The audio buffer to analyze
 * @returns The detected volume level in dB
 */
export const analyzeVolume = (audioBuffer: AudioBuffer): number => {
  const channelData = audioBuffer.getChannelData(0); // Use first channel for analysis
  let sum = 0;
  
  // Calculate RMS (Root Mean Square)
  for (let i = 0; i < channelData.length; i++) {
    sum += channelData[i] * channelData[i];
  }
  
  const rms = Math.sqrt(sum / channelData.length);
  
  // Convert to dB
  const db = 20 * Math.log10(rms);
  
  return db;
};

/**
 * Calculates the gain adjustment needed to normalize volume
 * @param detectedLevel - The detected volume level in dB
 * @returns The gain adjustment factor (multiply by this value)
 */
export const calculateGainAdjustment = (detectedLevel: number): number => {
  const dbDifference = TARGET_LEVEL - detectedLevel;
  return Math.pow(10, dbDifference / 20);
};

/**
 * Applies volume normalization to an audio element
 * @param audioElement - The HTML audio element to normalize
 * @param audioContext - The Web Audio API context
 * @returns A GainNode that has been connected to the audio element
 */
export const applyVolumeNormalization = async (
  audioElement: HTMLAudioElement,
  audioContext: AudioContext
): Promise<GainNode> => {
  // Create a gain node for volume adjustment
  const gainNode = audioContext.createGain();
  
  try {
    // Fetch the audio file
    const response = await fetch(audioElement.src);
    const arrayBuffer = await response.arrayBuffer();
    
    // Decode the audio data
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
    
    // Analyze volume and calculate adjustment
    const detectedLevel = analyzeVolume(audioBuffer);
    const gainAdjustment = calculateGainAdjustment(detectedLevel);
    
    // Apply the gain adjustment
    gainNode.gain.value = gainAdjustment;
    
    console.log(`ReplayGain: Detected level ${detectedLevel.toFixed(2)}dB, applied gain ${gainAdjustment.toFixed(2)}`);
    
    return gainNode;
  } catch (error) {
    console.error('Error applying ReplayGain:', error);
    // Return the gain node with default gain in case of error
    gainNode.gain.value = 1.0;
    return gainNode;
  }
};

/**
 * Creates an audio processing pipeline with ReplayGain
 * @param audioElement - The HTML audio element
 * @param audioContext - The Web Audio API context
 * @returns An object containing the source and gain nodes
 */
export const createAudioPipeline = async (
  audioElement: HTMLAudioElement,
  audioContext: AudioContext
): Promise<{ source: MediaElementAudioSourceNode; gainNode: GainNode }> => {
  // Create source from audio element
  const source = audioContext.createMediaElementSource(audioElement);
  
  // Create and configure gain node
  const gainNode = await applyVolumeNormalization(audioElement, audioContext);
  
  // Connect the nodes
  source.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  return { source, gainNode };
};

/**
 * Parse ReplayGain tags from audio metadata
 * @param metadata - The audio metadata object
 * @returns The gain adjustment value or null if not found
 */
export const parseReplayGainTags = (metadata: any): number | null => {
  // Check for common ReplayGain tag formats
  const trackGain = metadata?.replaygain_track_gain;
  const albumGain = metadata?.replaygain_album_gain;
  
  if (trackGain) {
    // Parse value like "-6.5 dB" to number
    const match = trackGain.match(/([-\d.]+)\s*dB/);
    if (match) {
      return Math.pow(10, parseFloat(match[1]) / 20);
    }
  }
  
  if (albumGain) {
    const match = albumGain.match(/([-\d.]+)\s*dB/);
    if (match) {
      return Math.pow(10, parseFloat(match[1]) / 20);
    }
  }
  
  return null;
};