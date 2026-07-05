/**
 * Backward-Compatibility Layer for Audio System
 * 
 * This file forwards calls to the centralized AudioManager.js.
 * This prevents breaking imports in App.js, HomeScreen.js, and GameScreen.js.
 */

import { AudioManager } from './AudioManager';

// Forwards to AudioManager.init
export async function setupAudio() {
  await AudioManager.init();
}

// Forwards to AudioManager.play('start')
export async function playStartSound() {
  await AudioManager.play('start');
}

// Forwards to AudioManager.play('crash')
export async function playCrashSound() {
  await AudioManager.play('crash');
}

// Forwards to AudioManager.play('score')
export async function playScoreSound() {
  await AudioManager.play('score');
}
