import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated, Dimensions } from 'react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// Pre-defined set of 20 coordinate markers for star distribution
const STAR_DATA = Array.from({ length: 20 }, (_, index) => ({
  id: index.toString(),
  x: Math.random() * 360,                     // Random X positions
  y: Math.random() * SCREEN_HEIGHT,           // Random Y heights
  size: Math.random() * 2 + 1,                // Random diameters (1px to 3px)
  opacity: Math.random() * 0.7 + 0.3,         // Random brightness layers
}));

/**
 * Starfield - Seamless scrolling background driven on the native render thread.
 * 
 * Performance Design:
 * - A single `Animated.Value` is looped continuously between 0 and SCREEN_HEIGHT.
 * - `useNativeDriver: true` offloads the translation calculations entirely to the device graphics card.
 * - Wrapped with React.memo to prevent unnecessary component tree reconciliation during 60fps game loops.
 * - Handles timing loops cleanly with a cleanup function on unmount, preventing native memory leaks.
 */
function Starfield({ speedMultiplier = 1 }) {
  // Anim value tracking Y translation offset
  const scrollAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Start continuous looping translation Y
    const animation = Animated.loop(
      Animated.timing(scrollAnim, {
        toValue: SCREEN_HEIGHT,
        duration: 9000 / speedMultiplier, // Control flow speed
        useNativeDriver: true, // Native acceleration
      })
    );
    
    animation.start();

    // Cleanup: Stop the animation loop immediately on unmount or speed change to prevent native thread leaks
    return () => {
      animation.stop();
    };
  }, [scrollAnim, speedMultiplier]);

  // Helper to map and draw star coordinates
  const renderStars = () => (
    STAR_DATA.map((star) => (
      <View
        key={star.id}
        style={[
          styles.star,
          {
            left: star.x,
            top: star.y,
            width: star.size,
            height: star.size,
            borderRadius: star.size / 2,
            opacity: star.opacity,
          },
        ]}
      />
    ))
  );

  return (
    <View style={styles.container} pointerEvents="none">
      <Animated.View
        style={[
          styles.scrollContainer,
          {
            // Translates the container Y downwards
            transform: [{ translateY: scrollAnim }],
          },
        ]}
      >
        {/* Top Layer (Starts off-screen above the viewport) */}
        <View style={[styles.starLayer, { top: -SCREEN_HEIGHT }]}>
          {renderStars()}
        </View>

        {/* Bottom Layer (Active screen viewport) */}
        <View style={styles.starLayer}>
          {renderStars()}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Fills background layer absolutely
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    overflow: 'hidden',
    zIndex: 0,
  },
  scrollContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: SCREEN_HEIGHT,
  },
  starLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT,
  },
  star: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
  },
});

// Wrap the Starfield in React.memo to prevent Virtual DOM reconciliation during the 60fps gameplay ticks
export default React.memo(Starfield);
