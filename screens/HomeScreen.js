import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Animated
} from 'react-native';

// Third-party Libraries
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

// Components
import Starfield from '../components/Starfield';
import AnimatedButton from '../components/AnimatedButton';

// Constants & Utilities
import Colors from '../constants/Colors';
import { playStartSound } from '../utils/audio';

/**
 * HomeScreen - The main hub for the Space Escape Runner game.
 * 
 * Features:
 * - Dynamic moving starfield space background.
 * - Scoreboard card overlays displaying personal last run and high score stats.
 * - Reusable AnimatedButton scaling transitions for interactive clicks.
 * - Pulse logo title animation.
 */
export default function HomeScreen({ navigation, currentScore = 0, highScore = 0 }) {
  // Animated value for pulsing the Title logo
  const logoScaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Logo Pulsing loop (grows and shrinks slowly to grab user attention)
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(logoScaleAnim, {
          toValue: 1.05,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(logoScaleAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    );
    
    animation.start();

    // Cleanup: Stop the loop animation immediately when the component unmounts to prevent leaks
    return () => {
      animation.stop();
    };
  }, [logoScaleAnim]);

  return (
    <View style={styles.container}>
      {/* Modern status-bar integration */}
      <StatusBar style="light" backgroundColor={Colors.background} />

      {/* Decorative Star Field Background */}
      <View style={styles.starField}>
        <Starfield speedMultiplier={0.5} />
        
        {/* Soft background neon glows - uses layered opacities for native support */}
        <View style={styles.cyanGlow} />
        <View style={styles.magentaGlow} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.mainContent}>
          
          {/* Pulsing Game Logo Title */}
          <Animated.View style={[styles.titleContainer, { transform: [{ scale: logoScaleAnim }] }]}>
            <Text style={styles.rocketEmoji}>🚀</Text>
            <Text style={styles.titleText}>SPACE ESCAPE</Text>
            <Text style={styles.subtitleText}>RUNNER</Text>
          </Animated.View>

          {/* Score Board Cards Row */}
          <View style={styles.scoreBoardContainer}>
            
            {/* Current Score Card */}
            <View style={styles.scoreCard} accessible={true} accessibilityLabel={`Last run score, ${currentScore} points`}>
              <Text style={styles.scoreLabel}>LAST RUN</Text>
              <Text style={styles.scoreValue}>{currentScore}</Text>
              <Text style={styles.scoreIcon}>🛸</Text>
            </View>

            {/* High Score Card */}
            <View style={[styles.scoreCard, styles.highScoreCardBorder]} accessible={true} accessibilityLabel={`High score, ${highScore} points`}>
              <Text style={styles.scoreLabel}>HIGH SCORE</Text>
              <Text style={[styles.scoreValue, { color: Colors.warning }]}>{highScore}</Text>
              <Text style={styles.scoreIcon}>🏆</Text>
            </View>

          </View>

          {/* Menu Buttons Group */}
          <View style={styles.buttonGroup}>
            
            {/* Start Game Button (Tactile Spring AnimatedButton) */}
            <AnimatedButton
              style={styles.startButton}
              scaleTo={0.95}
              onPress={() => {
                playStartSound(); // Play start sound effect
                navigation.navigate('Game');
              }}
              accessibilityLabel="Start Game"
              accessibilityHint="Starts a new space runner game run"
            >
              <Text style={styles.startButtonText}>START GAME</Text>
            </AnimatedButton>

            {/* Settings Button (Disabled State) */}
            <TouchableOpacity 
              style={styles.disabledButton} 
              activeOpacity={1}
              disabled={true}
              accessible={true}
              accessibilityLabel="Settings"
              accessibilityHint="Settings panel is currently locked"
              accessibilityState={{ disabled: true }}
            >
              <Text style={styles.disabledButtonText}>SETTINGS (LOCKED)</Text>
            </TouchableOpacity>

          </View>
        </View>

        {/* Footer info text */}
        <Text style={styles.footerVersion}>SPACE ESCAPE CORE • v1.0.0</Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  safeArea: {
    flex: 1,
  },
  starField: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  // Soft background neon glows - uses layered opacities without CSS filter blurs for cross-platform safety
  cyanGlow: {
    position: 'absolute',
    top: '15%',
    left: '5%',
    width: 280,
    height: 280,
    backgroundColor: 'rgba(0, 240, 255, 0.04)',
    borderRadius: 140,
  },
  magentaGlow: {
    position: 'absolute',
    bottom: '20%',
    right: '5%',
    width: 280,
    height: 280,
    backgroundColor: 'rgba(255, 0, 122, 0.03)',
    borderRadius: 140,
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    zIndex: 1,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  rocketEmoji: {
    fontSize: 55,
    marginBottom: 12,
  },
  titleText: {
    fontSize: 34,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: 4,
    textShadowColor: 'rgba(0, 240, 255, 0.55)', // Increased glow contrast
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 12,
  },
  subtitleText: {
    fontSize: 42,
    fontWeight: '900',
    color: Colors.secondary,
    letterSpacing: 6,
    marginTop: -2,
    textShadowColor: 'rgba(255, 0, 122, 0.55)', // Increased glow contrast
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 12,
  },
  scoreBoardContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 320,
    gap: 16,
    marginBottom: 50,
  },
  scoreCard: {
    flex: 1,
    backgroundColor: 'rgba(17, 13, 37, 0.85)', // Darker, higher contrast backdrop
    borderWidth: 1.5,
    borderColor: 'rgba(0, 240, 255, 0.3)', // Thicker neon cyan tint border
    borderRadius: 20,
    paddingVertical: 22,
    paddingHorizontal: 12,
    alignItems: 'center',
    position: 'relative',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2, // Neon shadow glow
    shadowRadius: 12,
    elevation: 4,
  },
  highScoreCardBorder: {
    borderColor: 'rgba(255, 199, 0, 0.4)', // Thicker neon gold tint border
    shadowColor: Colors.warning,
  },
  scoreLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 2,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  scoreValue: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.text,
    fontVariant: ['tabular-nums'],
  },
  scoreIcon: {
    fontSize: 18,
    marginTop: 8,
    opacity: 0.9,
  },
  buttonGroup: {
    width: '100%',
    maxWidth: 280,
    gap: 16,
  },
  startButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.25)', // Inner shine border
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, // Vibrant button glow
    shadowRadius: 12,
    elevation: 6,
  },
  startButtonText: {
    color: Colors.background,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 3,
  },
  disabledButton: {
    backgroundColor: 'rgba(30, 24, 54, 0.3)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.6,
  },
  disabledButtonText: {
    color: 'rgba(107, 104, 136, 0.6)',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
  },
  footerVersion: {
    fontSize: 11,
    color: 'rgba(67, 59, 99, 0.8)', // Slightly brighter for visibility
    textAlign: 'center',
    letterSpacing: 2.5,
    fontWeight: '700',
    marginBottom: 16,
  },
});
