import { Audio } from 'expo-av';

/**
 * AudioManager - Centralized Mobile Game Audio System
 * 
 * Architecture Design:
 * 1. Encapsulation: All audio states (instances, constants, configs) are hidden inside the manager.
 * 2. Independent Failures: Each sound loads in its own try/catch block. If one file (local or remote)
 *    is missing or returns 404, it is disabled gracefully, allowing other sounds to still function.
 * 3. Hot-Swapping Local Assets: Because Metro statically compiles all `require` statements,
 *    referencing non-existent files will crash the build. We use verified remote CDNs as the default,
 *    and provide commented-out local asset requires that can be safely activated once files are copied.
 */

// Centralized remote CDN sound sources (Phaser Labs public assets)
const REMOTE_SOURCES = {
  start: 'https://labs.phaser.io/assets/audio/SoundEffects/blaster.mp3',   // Teleport/Blaster
  crash: 'https://labs.phaser.io/assets/audio/SoundEffects/explosion.mp3', // Explosion
  score: 'https://labs.phaser.io/assets/audio/SoundEffects/p-ping.mp3'     // High-pitched UI ping
};

// Map of preloaded Sound instances
const soundInstances = {
  start: null,
  crash: null,
  score: null
};

export const AudioManager = {
  /**
   * init - Configures the hardware audio playback settings and preloads all game sounds.
   * 
   * How it works:
   * 1. Silent Mode: Configures the OS to play audio over the phone's physical mute/silent switches.
   * 2. garbage Collection: Safely unloads any existing sound instances to prevent memory leaks.
   * 3. Independent Preloading: Calls `Audio.Sound.createAsync()` on each source.
   *    If any sound throws a 404 or fails, it catches the error and keeps the instance as null (silent fallback).
   */
  async init() {
    try {
      // Configure hardware playback behaviors
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        shouldRouteThroughEarpieceAndroid: false,
      });
    } catch (error) {
      console.warn('AudioManager: Failed to configure audio mode:', error.message || error);
    }

    // Safely unload any old instances to avoid memory leaks
    await this.shutdown();

    // --- PRELOAD START SFX ---
    try {
      // NOTE: To swap for a local file, copy `start.mp3` to `assets/sounds/` and use:
      // const source = require('../assets/sounds/start.mp3');
      const source = { uri: REMOTE_SOURCES.start };
      
      const { sound } = await Audio.Sound.createAsync(source);
      soundInstances.start = sound;
    } catch (error) {
      console.warn('AudioManager: Start sound failed to preload (disabled gracefully):', error.message || error);
    }

    // --- PRELOAD CRASH SFX ---
    try {
      // NOTE: To swap for a local file, copy `crash.mp3` to `assets/sounds/` and use:
      // const source = require('../assets/sounds/crash.mp3');
      const source = { uri: REMOTE_SOURCES.crash };
      
      const { sound } = await Audio.Sound.createAsync(source);
      soundInstances.crash = sound;
    } catch (error) {
      console.warn('AudioManager: Crash sound failed to preload (disabled gracefully):', error.message || error);
    }

    // --- PRELOAD SCORE SFX ---
    try {
      // NOTE: To swap for a local file, copy `score.mp3` to `assets/sounds/` and use:
      // const source = require('../assets/sounds/score.mp3');
      const source = { uri: REMOTE_SOURCES.score };
      
      const { sound } = await Audio.Sound.createAsync(source);
      soundInstances.score = sound;
    } catch (error) {
      console.warn('AudioManager: Score sound failed to preload (disabled gracefully):', error.message || error);
    }
  },

  /**
   * play - Plays a preloaded sound effect instantly with zero latency.
   * 
   * How it works:
   * 1. Safe Checking: Verifies if the sound object exists (was preloaded successfully).
   * 2. Replay: Triggers `replayAsync()` which resets the playhead to 0 and plays the sound immediately.
   * 3. Silence: If the sound is missing (null), it fails silently without crashing gameplay.
   * 
   * @param {string} soundName - Name of the sound ('start', 'crash', 'score').
   */
  async play(soundName) {
    try {
      const sound = soundInstances[soundName];
      if (sound) {
        await sound.replayAsync();
      }
    } catch (error) {
      console.warn(`AudioManager: Failed to play sound "${soundName}":`, error.message || error);
    }
  },

  /**
   * shutdown - Safely unloads all loaded sound files from device memory.
   * 
   * How it works:
   * 1. Iterates through all keys in the `soundInstances` map.
   * 2. Calls `unloadAsync()` on any active Sound object.
   * 3. Sets the reference to null so it can be picked up by the JS garbage collector.
   */
  async shutdown() {
    for (const key in soundInstances) {
      try {
        if (soundInstances[key]) {
          await soundInstances[key].unloadAsync();
          soundInstances[key] = null;
        }
      } catch (error) {
        // Fail silently during cleanup/garbage collection
      }
    }
  }
};
