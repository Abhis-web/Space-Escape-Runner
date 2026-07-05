import React, { useState, useEffect } from 'react';
import { LogBox } from 'react-native';

// Third-party Libraries
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Components
import ErrorBoundary from './components/ErrorBoundary';

// Screens
import HomeScreen from './screens/HomeScreen';
import GameScreen from './screens/GameScreen';

// Utilities
import { loadHighScore, saveHighScore } from './utils/highScore';
import { setupAudio } from './utils/audio';

// Silence legacy deprecation console warnings for expo-av and SafeAreaView
LogBox.ignoreLogs([
  '[expo-av]',
  'SafeAreaView has been deprecated',
]);

// Initialize the Native Stack Navigator
const Stack = createNativeStackNavigator();

/**
 * App - Entry point of Space Escape Runner.
 * 
 * Audio Initialization:
 * - On launch, the startup hook preloads the sound files (start, crash, score)
 *   by calling `setupAudio()` to ensure zero-latency playback.
 */
export default function App() {
  const [highScore, setHighScore] = useState(0);
  const [lastScore, setLastScore] = useState(0);

  // Load the persisted high score and preload audio on launch
  useEffect(() => {
    async function initGame() {
      // Load score
      const storedHighScore = await loadHighScore();
      setHighScore(storedHighScore);

      // Preload game audio assets
      await setupAudio();
    }
    initGame();
  }, []);

  // Callback function triggered by GameScreen when the spaceship collides
  const handleGameOver = (finalScore) => {
    setLastScore(finalScore);
    
    // Check if the current run is a new personal high score
    if (finalScore > highScore) {
      setHighScore(finalScore);
      saveHighScore(finalScore); // Save to AsyncStorage in the background
    }
  };

  return (
    <ErrorBoundary>
      <NavigationContainer>
        <Stack.Navigator 
          initialRouteName="Home"
          screenOptions={{
            headerShown: false, // Disables standard top headers
          }}
        >
          {/* 
            We use custom render functions (child callbacks) instead of the 'component' prop.
            This is the standard React Navigation pattern to pass custom props down to screens.
          */}
          <Stack.Screen name="Home">
            {(props) => (
              <HomeScreen 
                {...props} 
                currentScore={lastScore} 
                highScore={highScore} 
              />
            )}
          </Stack.Screen>

          <Stack.Screen name="Game">
            {(props) => (
              <GameScreen 
                {...props} 
                onGameOver={handleGameOver} 
              />
            )}
          </Stack.Screen>
        </Stack.Navigator>
      </NavigationContainer>
    </ErrorBoundary>
  );
}
