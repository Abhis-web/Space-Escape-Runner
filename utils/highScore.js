import AsyncStorage from '@react-native-async-storage/async-storage';
import GameConfig from '../constants/GameConfig';

/**
 * AsyncStorage Explanation for Beginners:
 * 
 * What is AsyncStorage?
 * - It is a simple, unencrypted, key-value storage system that lets your app save data 
 *   on the user's device so it isn't lost when the app is closed or restarted.
 * - Think of it like Web LocalStorage, but built for React Native.
 * 
 * Why is it "Async" (Asynchronous)?
 * - Reading and writing data to a mobile phone's hard drive takes time. If the app waited
 *   for the drive to finish, the screen would freeze.
 * - AsyncStorage runs in the background. Because of this, it returns "Promises" (guarantees
 *   that the work will finish eventually). We use `async` and `await` keywords so JavaScript
 *   knows to wait for the storage to finish before proceeding, without blocking the app UI.
 * 
 * Key Methods used here:
 * - `AsyncStorage.getItem(key)`: Fetches the stored value.
 * - `AsyncStorage.setItem(key, value)`: Saves a value under the key. Values must be STRINGS.
 */

/**
 * loadHighScore - Fetches the saved high score from the device's storage.
 * 
 * @returns {Promise<number>} - Resolves to the high score number (0 if none exists).
 */
export async function loadHighScore() {
  try {
    // 1. Ask AsyncStorage to fetch the value saved under our high score storage key
    const value = await AsyncStorage.getItem(GameConfig.STORAGE_KEYS.HIGH_SCORE);
    
    // 2. If a value was found, convert it from a string to an integer number. Else return 0.
    return value !== null ? parseInt(value, 10) : 0;
  } catch (error) {
    // Log any filesystem read errors in the console
    console.error('Failed to load high score from storage:', error);
    return 0;
  }
}

/**
 * saveHighScore - Saves the high score to the device's storage.
 * 
 * @param {number} score - The new high score to persist.
 */
export async function saveHighScore(score) {
  try {
    // 1. AsyncStorage only stores STRINGS. We convert our score number to a string using .toString()
    const scoreStr = score.toString();
    
    // 2. Write the string value to the device's storage
    await AsyncStorage.setItem(GameConfig.STORAGE_KEYS.HIGH_SCORE, scoreStr);
  } catch (error) {
    // Log any filesystem write errors in the console
    console.error('Failed to save high score to storage:', error);
  }
}
