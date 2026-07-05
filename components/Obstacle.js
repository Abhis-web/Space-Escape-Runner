import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated } from 'react-native';

// Constants
import Colors from '../constants/Colors';

/**
 * Obstacle - A reusable component representing a falling space asteroid/laser hazard.
 * 
 * Performance Design:
 * - Wrapped in React.memo to ensure it only renders when position or size props change.
 * - Caches the rotation interpolation in a `useRef` container. This avoids recreating a new 
 *   interpolation node on every single gameplay tick, preventing garbage collection spikes.
 * - Handles timing loops cleanly with a cleanup function on unmount, preventing native memory leaks.
 */
function Obstacle({ x = 0, y = 0, size = 30 }) {
  // Animated value for rotation tracking
  const spinAnim = useRef(new Animated.Value(0)).current;

  // Cache the interpolation object so it is only allocated once on mount
  const spin = useRef(
    spinAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    })
  ).current;

  useEffect(() => {
    // 1. Continuous loop animation
    const animation = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        // Tumbling speed is randomized between 3 and 5 seconds per full rotation
        duration: 3000 + Math.random() * 2000, 
        useNativeDriver: true,
      })
    );
    
    animation.start();

    // Cleanup: Stop the animation loop immediately on unmount to prevent native thread leaks
    return () => {
      animation.stop();
    };
  }, [spinAnim]);

  return (
    <Animated.View 
      style={[
        styles.obstacleWrapper, 
        { 
          left: x, 
          bottom: y, 
          width: size, 
          height: size,
          borderRadius: size * 0.4, 
          transform: [{ rotate: spin }]
        }
      ]}
    >
      {/* 1. Asteroid Core */}
      <View 
        style={[
          styles.asteroidCore, 
          { 
            width: size * 0.85, 
            height: size * 0.85, 
            borderRadius: size * 0.35 
          }
        ]}
      >
        {/* 2. Crater Highlight 1 */}
        <View 
          style={[
            styles.crater, 
            { 
              width: size * 0.25, 
              height: size * 0.25, 
              borderRadius: size * 0.125,
              top: '20%',
              left: '20%',
            }
          ]} 
        />

        {/* 3. Crater Highlight 2 */}
        <View 
          style={[
            styles.crater, 
            { 
              width: size * 0.15, 
              height: size * 0.15, 
              borderRadius: size * 0.075,
              bottom: '25%',
              right: '20%',
            }
          ]} 
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  obstacleWrapper: {
    position: 'absolute',
    backgroundColor: '#1E122C',
    borderWidth: 2,
    borderColor: Colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.danger,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 4,
  },
  asteroidCore: {
    backgroundColor: '#130B1C',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  crater: {
    position: 'absolute',
    backgroundColor: '#2C1D3E',
    borderWidth: 1,
    borderColor: 'rgba(255, 49, 49, 0.2)',
  },
});

// Wrap Obstacle in React.memo to prevent unnecessary component tree reconciliation during 60fps game loops.
export default React.memo(Obstacle);
