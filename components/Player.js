import React from 'react';
import { StyleSheet, View, Animated } from 'react-native';

// Constants
import Colors from '../constants/Colors';

/**
 * Player - A reusable component representing the player's spaceship.
 * 
 * Performance Design:
 * - Wrapped in React.memo to optimize rendering checks.
 * - Under active play, coordinates change frequently, but memoization saves render runs 
 *   when the ship is stationary (e.g. at limits, during start screen, or under active pause).
 */
function Player({ x = 0, y = 0, size = 40, rotation = '0deg' }) {
  // Proportional height ratio (fuselage height is 1.25x the width)
  const shipHeight = size * 1.25;

  return (
    <Animated.View 
      style={[
        styles.shipWrapper, 
        { 
          left: x, 
          bottom: y, 
          width: size, 
          height: shipHeight,
          transform: [{ rotate: rotation }]
        }
      ]}
    >
      {/* 1. Main Fuselage Body */}
      <View style={[styles.shipBody, { width: size * 0.5, height: shipHeight * 0.8 }]}>
        {/* 2. Cockpit Canopy */}
        <View 
          style={[
            styles.shipCockpit, 
            { 
              width: size * 0.3, 
              height: shipHeight * 0.3, 
              top: shipHeight * 0.12 
            }
          ]} 
        />
        
        {/* 3. Engine Thruster Flame */}
        <View 
          style={[
            styles.thrusterFlame, 
            { 
              width: size * 0.2, 
              height: size * 0.2, 
              bottom: -size * 0.15 
            }
          ]} 
        />
      </View>

      {/* 4. Left Wing */}
      <View 
        style={[
          styles.wingLeft, 
          { 
            width: size * 0.35, 
            height: shipHeight * 0.4, 
            left: size * 0.1, 
            bottom: shipHeight * 0.08,
            borderTopLeftRadius: size * 0.25,
          }
        ]}
      >
        {/* 5. Left Wing Laser Nozzle */}
        <View 
          style={[
            styles.wingLaser, 
            { 
              width: size * 0.08, 
              height: size * 0.25, 
              top: -size * 0.1,
              left: size * 0.05 
            }
          ]} 
        />
      </View>

      {/* 6. Right Wing */}
      <View 
        style={[
          styles.wingRight, 
          { 
            width: size * 0.35, 
            height: shipHeight * 0.4, 
            right: size * 0.1, 
            bottom: shipHeight * 0.08,
            borderTopRightRadius: size * 0.25,
          }
        ]}
      >
        {/* 7. Right Wing Laser Nozzle */}
        <View 
          style={[
            styles.wingLaser, 
            { 
              width: size * 0.08, 
              height: size * 0.25, 
              top: -size * 0.1,
              right: size * 0.05 
            }
          ]} 
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shipWrapper: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shipBody: {
    backgroundColor: Colors.primary, // Neon Cyan
    borderRadius: 8,
    alignItems: 'center',
    position: 'relative',
    zIndex: 2,
  },
  shipCockpit: {
    backgroundColor: Colors.background,
    borderRadius: 4,
    position: 'absolute',
  },
  wingLeft: {
    position: 'absolute',
    backgroundColor: Colors.accent, // Neon Purple
    borderBottomLeftRadius: 3,
    justifyContent: 'flex-start',
    zIndex: 1,
  },
  wingRight: {
    position: 'absolute',
    backgroundColor: Colors.accent, // Neon Purple
    borderBottomRightRadius: 3,
    justifyContent: 'flex-start',
    zIndex: 1,
  },
  wingLaser: {
    position: 'absolute',
    backgroundColor: Colors.secondary,
    borderRadius: 2,
  },
  thrusterFlame: {
    position: 'absolute',
    backgroundColor: Colors.danger,
    borderRadius: 4,
    shadowColor: Colors.danger,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 3,
  },
});

// Wrap Player in React.memo to prevent unnecessary component tree reconciliation during 60fps game loops.
export default React.memo(Player);
