import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Dimensions,
  Modal,
  PanResponder,
  Animated
} from 'react-native';

// Third-party Libraries
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

// Components
import Player from '../components/Player';
import Obstacle from '../components/Obstacle';
import Starfield from '../components/Starfield';
import AnimatedButton from '../components/AnimatedButton';

// Constants & Utilities
import Colors from '../constants/Colors';
import GameConfig from '../constants/GameConfig';
import { checkCollision } from '../utils/collision';
import { playStartSound, playCrashSound, playScoreSound } from '../utils/audio';

// Fetch the device screen dimensions dynamically to ensure responsive layouts
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

/**
 * createRandomObstacle - Hoisted static helper to spawn random obstacles.
 * Hoisting this outside of the component body prevents it from being recreated
 * during every state-tick re-render, reducing allocation overhead.
 */
const createRandomObstacle = (id, startYOffset = 0) => {
  const size = Math.floor(Math.random() * 25) + 20;
  const x = Math.floor(Math.random() * (SCREEN_WIDTH - size - 8)) + 4;
  const y = SCREEN_HEIGHT + startYOffset;
  const speed = Math.random() * 4 + 3;
  
  return { id, x, y, size, speed };
};

/**
 * GameScreen - Decoupled Game Loop & Render Architecture with Animated Visuals and Sound.
 */
export default function GameScreen({ navigation, onGameOver }) {
  // ----------------------------------------
  // 1. IN-MEMORY GAME PHYSICS STATE (REFS)
  // ----------------------------------------
  const gameState = useRef({
    playerX: SCREEN_WIDTH / 2 - GameConfig.ARENA.PLAYER_WIDTH / 2, // Ship coordinate
    obstacles: [],      // Falling obstacles list
    score: 0,          // Score
    framesElapsed: 0,  // Survival frame counter
  });

  // ----------------------------------------
  // 2. REACT RENDERING STATES
  // ----------------------------------------
  const [tick, setTick] = useState(0); // Trigger repaint
  const [isPaused, setIsPaused] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);

  // Constraints
  const minX = 4;
  const maxX = SCREEN_WIDTH - GameConfig.ARENA.PLAYER_WIDTH - 4;

  // Refs for checking states in loop closures
  const isPausedRef = useRef(isPaused);
  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  const isGameOverRef = useRef(isGameOver);
  useEffect(() => {
    isGameOverRef.current = isGameOver;
  }, [isGameOver]);

  const scoreRef = useRef(0);
  useEffect(() => {
    scoreRef.current = gameState.current.score;
  }, [tick]);

  // Touch arrows pressed states
  const movingLeft = useRef(false);
  const movingRight = useRef(false);
  
  // Game Loop request ID
  const animationFrameId = useRef(null);
  const moveSpeed = 6;

  // ----------------------------------------
  // 3. REACT NATIVE ANIMATION VALUES (REFS)
  // ----------------------------------------
  const tiltAnim = useRef(new Animated.Value(0)).current;          // Ship tilt value (-1 to 1)
  const gameOverFade = useRef(new Animated.Value(0)).current;      // Game Over modal bg opacity
  const gameOverSlide = useRef(new Animated.Value(0)).current;     // Game Over modal card Y offset
  const pauseFade = useRef(new Animated.Value(0)).current;          // Pause modal bg opacity
  const pauseSlide = useRef(new Animated.Value(0)).current;         // Pause modal card Y offset

  // ----------------------------------------
  // 4. ANIMATION CONTROLLER FUNCTIONS & CACHED INTERPOLATIONS
  // ----------------------------------------
  const triggerTilt = (toValue) => {
    Animated.spring(tiltAnim, {
      toValue,
      friction: 5,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  // Interpolate the -1 to 1 tilt scale into standard degree string formats.
  // Cache the interpolation object so it is only allocated once on mount.
  const shipRotation = useRef(
    tiltAnim.interpolate({
      inputRange: [-1, 1],
      outputRange: ['-12deg', '12deg'],
    })
  ).current;

  // Modal entrance trigger for Game Over screen
  useEffect(() => {
    if (isGameOver) {
      gameOverFade.setValue(0);
      gameOverSlide.setValue(SCREEN_HEIGHT * 0.4); // Start below the viewport
      
      Animated.parallel([
        Animated.timing(gameOverFade, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(gameOverSlide, { toValue: 0, friction: 6, tension: 40, useNativeDriver: true }),
      ]).start();
    }
  }, [isGameOver, gameOverFade, gameOverSlide]);

  // Modal entrance trigger for Pause screen
  useEffect(() => {
    if (isPaused) {
      pauseFade.setValue(0);
      pauseSlide.setValue(SCREEN_HEIGHT * 0.3); // Start slightly below viewport
      
      Animated.parallel([
        Animated.timing(pauseFade, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.spring(pauseSlide, { toValue: 0, friction: 7, tension: 45, useNativeDriver: true }),
      ]).start();
    }
  }, [isPaused, pauseFade, pauseSlide]);

  // ----------------------------------------
  // 5. MAIN DECOUPLED GAME LOOP (requestAnimationFrame)
  // ----------------------------------------
  const gameLoop = () => {
    // Only update and loop if the game is actively running (not paused/over)
    if (!isPausedRef.current && !isGameOverRef.current) {
      // A. Player continuous buttons movement
      let playerDelta = 0;
      if (movingLeft.current) playerDelta -= moveSpeed;
      if (movingRight.current) playerDelta += moveSpeed;

      if (playerDelta !== 0) {
        gameState.current.playerX = Math.max(minX, Math.min(gameState.current.playerX + playerDelta, maxX));
      }

      // B. Survival score increment (Every 60 frames = 1 second)
      gameState.current.framesElapsed += 1;
      if (gameState.current.framesElapsed >= 60) {
        gameState.current.score += GameConfig.GAMEPLAY.POINTS_PER_SECOND;
        gameState.current.framesElapsed = 0;
        playScoreSound(); // Play dynamic score click sound
      }

      const playerRect = {
        x: gameState.current.playerX,
        y: GameConfig.ARENA.GROUND_HEIGHT + 10,
        width: GameConfig.ARENA.PLAYER_WIDTH,
        height: GameConfig.ARENA.PLAYER_HEIGHT,
      };

      let collisionDetected = false;

      // C. Move obstacles & run collisions
      gameState.current.obstacles = gameState.current.obstacles.map((obs) => {
        const nextY = obs.y - obs.speed;

        const obstacleRect = {
          x: obs.x,
          y: nextY,
          width: obs.size,
          height: obs.size,
        };

        if (checkCollision(playerRect, obstacleRect)) {
          collisionDetected = true;
        }

        if (nextY < GameConfig.ARENA.GROUND_HEIGHT - obs.size) {
          return createRandomObstacle(obs.id, 50);
        }

        return { ...obs, y: nextY };
      });

      // D. Handle Crash Failed state
      if (collisionDetected) {
        setIsGameOver(true);
        playCrashSound(); // Play crash sound effect instantly
        if (onGameOver) {
          onGameOver(gameState.current.score);
        }
      }

      // E. Trigger Paint redraw tick
      setTick((t) => t + 1);

      // F. Schedule next frame ONLY if the game remains running
      if (!isPausedRef.current && !isGameOverRef.current && !collisionDetected) {
        animationFrameId.current = requestAnimationFrame(gameLoop);
      }
    }
  };

  // ----------------------------------------
  // 6. GAME LIFECYCLE MANAGEMENT
  // ----------------------------------------
  
  // Initialize game state on mount
  useEffect(() => {
    gameState.current.score = 0;
    gameState.current.framesElapsed = 0;
    gameState.current.playerX = SCREEN_WIDTH / 2 - GameConfig.ARENA.PLAYER_WIDTH / 2;
    gameState.current.obstacles = [
      createRandomObstacle(1, 0),
      createRandomObstacle(2, 220),
      createRandomObstacle(3, 440)
    ];
    setTick(0);
  }, []);

  // Control physics loop execution lifecycle based on active state variables
  useEffect(() => {
    if (!isPaused && !isGameOver) {
      // Start or resume loop execution
      animationFrameId.current = requestAnimationFrame(gameLoop);
    } else {
      // Cancel pending frame requests immediately to suspend loop and save CPU power
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
        animationFrameId.current = null;
      }
    }

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isPaused, isGameOver]);

  // ----------------------------------------
  // 7. TOUCH CONTROLS HANDLERS (useCallback Optimized)
  // ----------------------------------------
  const handlePressLeftIn = useCallback(() => {
    movingLeft.current = true;
    triggerTilt(-1); // Tilt left
  }, []);

  const handlePressLeftOut = useCallback(() => {
    movingLeft.current = false;
    if (!movingRight.current) triggerTilt(0); // Snap back to center
  }, []);

  const handlePressRightIn = useCallback(() => {
    movingRight.current = true;
    triggerTilt(1); // Tilt right
  }, []);

  const handlePressRightOut = useCallback(() => {
    movingRight.current = false;
    if (!movingLeft.current) triggerTilt(0); // Snap back to center
  }, []);

  // ----------------------------------------
  // 8. SWIPE & DRAG GESTURES (PanResponder)
  // ----------------------------------------
  const dragStartPlayerX = useRef(0);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      
      onPanResponderGrant: () => {
        if (isGameOverRef.current || isPausedRef.current) return;
        dragStartPlayerX.current = gameState.current.playerX;
      },
      
      onPanResponderMove: (evt, gestureState) => {
        if (isGameOverRef.current || isPausedRef.current) return;
        const newX = dragStartPlayerX.current + gestureState.dx;
        
        // Mutate ref
        gameState.current.playerX = Math.max(minX, Math.min(newX, maxX));
        
        // Tilt the ship dynamically based on swipe velocity (gestureState.vx)
        const dynamicTilt = Math.max(-1, Math.min(gestureState.vx * 1.6, 1));
        triggerTilt(dynamicTilt);

        setTick((t) => t + 1);
      },
      
      onPanResponderRelease: () => {
        triggerTilt(0);
      },
      onPanResponderTerminate: () => {
        triggerTilt(0);
      },
    })
  ).current;

  // ----------------------------------------
  // 9. RESTARTS & PAUSE ACTIONS (useCallback Optimized)
  // ----------------------------------------
  const handleRestart = useCallback(() => {
    // Reset in-memory values
    gameState.current.score = 0;
    gameState.current.framesElapsed = 0;
    gameState.current.playerX = SCREEN_WIDTH / 2 - GameConfig.ARENA.PLAYER_WIDTH / 2;
    gameState.current.obstacles = [
      createRandomObstacle(1, 0),
      createRandomObstacle(2, 220),
      createRandomObstacle(3, 440)
    ];
    
    setIsPaused(false);
    setIsGameOver(false);
    setTick((t) => t + 1);

    // Play start game teleport sound again
    playStartSound();
  }, []);

  const handleTogglePause = useCallback(() => {
    setIsPaused((prev) => {
      if (isGameOverRef.current) return prev;
      return !prev;
    });
  }, []);

  return (
    <View style={styles.container}>
      {/* Modern status-bar integration */}
      <StatusBar style="light" backgroundColor={Colors.background} />

      {/* Decorative Background (Moving Starfield) */}
      <View style={styles.starField}>
        <Starfield speedMultiplier={1.0} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        
        {/* HUD HEADER */}
        <View style={styles.hudHeader}>
          <View style={styles.scoreContainer} accessible={true} accessibilityLabel={`Current score is ${gameState.current.score} points`}>
            <Text style={styles.hudLabel}>SCORE</Text>
            <Text style={styles.hudScoreValue}>{gameState.current.score}</Text>
          </View>

          <View style={styles.controlRow}>
            {/* Tactile HUD Restart Button */}
            <AnimatedButton 
              style={styles.controlButton} 
              onPress={handleRestart}
              accessibilityLabel="Restart Game"
              accessibilityHint="Resets the flight parameters and returns ship to starting coordinates"
            >
              <Text style={styles.controlButtonText}>🔄</Text>
            </AnimatedButton>

            {/* Tactile HUD Pause Button */}
            <AnimatedButton 
              style={styles.controlButton} 
              onPress={handleTogglePause}
              accessibilityLabel="Pause Game"
              accessibilityHint="Suspends gameplay and opens flight systems menu"
            >
              <Text style={styles.controlButtonText}>⏸️</Text>
            </AnimatedButton>
          </View>
        </View>

        {/* PLAY AREA */}
        <View 
          style={styles.playArea} 
          {...panResponder.panHandlers}
          accessible={true}
          accessibilityLabel="Active game screen sector"
          accessibilityHint="Swipe or drag horizontally to pilot the ship"
        >
          
          <View style={styles.laserBoundaryLeft} />
          <View style={styles.laserBoundaryRight} />

          {/* Falling Obstacles (Rotating/Tumbling Asteroids) */}
          {gameState.current.obstacles.map((obs) => (
            <Obstacle 
              key={obs.id} 
              x={obs.x} 
              y={obs.y} 
              size={obs.size} 
            />
          ))}

          {/* PLAYER SPACESHIP Component (Tilts on horizontal movement) */}
          <Player 
            x={gameState.current.playerX} 
            y={GameConfig.ARENA.GROUND_HEIGHT + 10} 
            size={GameConfig.ARENA.PLAYER_WIDTH} 
            rotation={shipRotation} 
          />

          {/* Ground Shield */}
          <View style={styles.groundPlatform}>
            <View style={styles.groundNeonStripe} />
            <Text style={styles.platformLabel}>SECTOR GROUND SHIELD ACTIVE</Text>
          </View>

          {/* GAMEPAD CONTROLS OVERLAY (With tactile scale spring buttons) */}
          <View style={styles.gamepadOverlay}>
            
            {/* Left Button */}
            <AnimatedButton
              style={styles.gamepadButton}
              scaleTo={0.82}
              activeOpacity={0.8}
              onPressIn={handlePressLeftIn}
              onPressOut={handlePressLeftOut}
              accessibilityLabel="Move Spaceship Left"
              accessibilityHint="Slides the spaceship to the left boundary"
            >
              <Text style={styles.gamepadButtonText}>◀</Text>
            </AnimatedButton>

            {/* Right Button */}
            <AnimatedButton
              style={styles.gamepadButton}
              scaleTo={0.82}
              activeOpacity={0.8}
              onPressIn={handlePressRightIn}
              onPressOut={handlePressRightOut}
              accessibilityLabel="Move Spaceship Right"
              accessibilityHint="Slides the spaceship to the right boundary"
            >
              <Text style={styles.gamepadButtonText}>▶</Text>
            </AnimatedButton>

          </View>

        </View>

      </SafeAreaView>

      {/* PAUSE MENU MODAL */}
      <Modal
        animationType="none"
        transparent={true}
        visible={isPaused}
        onRequestClose={handleTogglePause}
      >
        <Animated.View style={[styles.modalOverlay, { opacity: pauseFade }]}>
          <Animated.View style={[styles.modalContent, { transform: [{ translateY: pauseSlide }] }]}>
            {/* Colored Neon Stripe Header */}
            <View style={[styles.modalTopLine, { backgroundColor: Colors.primary }]} />
            
            <Text style={styles.modalTitle}>SYSTEMS PAUSED</Text>
            <View style={styles.titleDivider} />
            
            <View style={styles.pauseMenuButtonGroup}>
              <AnimatedButton 
                style={styles.primaryModalButton}
                onPress={handleTogglePause}
                accessibilityLabel="Resume Mission"
                accessibilityHint="Closes the system menu and resumes running"
              >
                <Text style={styles.primaryModalButtonText}>RESUME MISSION</Text>
              </AnimatedButton>

              <AnimatedButton 
                style={styles.secondaryModalButton}
                onPress={handleRestart}
                accessibilityLabel="Restart Run"
                accessibilityHint="Closes the system menu and restarts the level"
              >
                <Text style={styles.secondaryModalButtonText}>RESTART RUN</Text>
              </AnimatedButton>

              <AnimatedButton 
                style={styles.dangerModalButton}
                onPress={() => {
                  setIsPaused(false);
                  navigation.goBack();
                }}
                accessibilityLabel="Abort Mission"
                accessibilityHint="Aborts the game run and exits to base screen"
              >
                <Text style={styles.dangerModalButtonText}>ABORT MISSION</Text>
              </AnimatedButton>
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>

      {/* GAME OVER MODAL */}
      <Modal
        animationType="none"
        transparent={true}
        visible={isGameOver}
        onRequestClose={handleRestart}
      >
        <Animated.View style={[styles.modalOverlay, { opacity: gameOverFade }]}>
          <Animated.View style={[styles.modalContent, { transform: [{ translateY: gameOverSlide }] }]}>
            {/* Colored Neon Stripe Header */}
            <View style={[styles.modalTopLine, { backgroundColor: Colors.danger }]} />
            
            <Text style={[styles.modalTitle, { color: Colors.danger }]}>MISSION FAILED</Text>
            <Text style={styles.gameOverSubTitle}>Your ship collided with space debris!</Text>
            <View style={[styles.titleDivider, { backgroundColor: Colors.danger }]} />
            
            <View style={styles.finalScoreContainer} accessible={true} accessibilityLabel={`Final run score is ${gameState.current.score} points`}>
              <Text style={styles.finalScoreLabel}>FINAL SCORE</Text>
              <Text style={styles.finalScoreValue}>{gameState.current.score} pts</Text>
            </View>

            <View style={styles.pauseMenuButtonGroup}>
              <AnimatedButton 
                style={[styles.primaryModalButton, { backgroundColor: Colors.danger }]}
                onPress={handleRestart}
                accessibilityLabel="Play Again"
                accessibilityHint="Starts a brand new game run instantly"
              >
                <Text style={styles.primaryModalButtonText}>PLAY AGAIN</Text>
              </AnimatedButton>

              <AnimatedButton 
                style={styles.secondaryModalButton}
                onPress={() => {
                  setIsGameOver(false);
                  navigation.goBack();
                }}
                accessibilityLabel="Exit to Base"
                accessibilityHint="Exits game over screen and returns to main base screen"
              >
                <Text style={styles.secondaryModalButtonText}>EXIT TO BASE</Text>
              </AnimatedButton>
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>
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
  hudHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 5,
    zIndex: 10,
  },
  scoreContainer: {
    backgroundColor: 'rgba(17, 13, 37, 0.85)', // Matches new higher contrast backdrop
    borderWidth: 1.5,
    borderColor: 'rgba(0, 240, 255, 0.3)', // Thicker neon cyan tint border
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 20,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25, // Soft hud glow
    shadowRadius: 10,
    elevation: 3,
  },
  hudLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  hudScoreValue: {
    fontSize: 22, // Slightly larger
    fontWeight: '900',
    color: Colors.warning,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  controlRow: {
    flexDirection: 'row',
    gap: 12,
  },
  controlButton: {
    width: 46, // Slightly wider
    height: 46,
    backgroundColor: 'rgba(17, 13, 37, 0.85)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.1)', // Brighter border outline
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButtonText: {
    fontSize: 16,
  },
  playArea: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  laserBoundaryLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: 'rgba(0, 240, 255, 0.25)', // Brighter border glow
  },
  laserBoundaryRight: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: 'rgba(0, 240, 255, 0.25)',
  },
  groundPlatform: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: GameConfig.ARENA.GROUND_HEIGHT,
    backgroundColor: '#0A0718', // Deeper solid black
    borderTopWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  groundNeonStripe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: Colors.primary,
  },
  platformLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: Colors.border,
    letterSpacing: 2.5,
    marginTop: 40,
  },
  gamepadOverlay: {
    position: 'absolute',
    bottom: 12,
    left: 20,
    right: 20,
    height: 66,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  gamepadButton: {
    width: 66, // Larger tap targets
    height: 66,
    borderRadius: 33,
    backgroundColor: 'rgba(17, 13, 37, 0.85)',
    borderWidth: 1.5,
    borderColor: Colors.primary, // Clearer cyan outlines
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 5,
  },
  gamepadButtonText: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
    textShadowColor: 'rgba(0, 240, 255, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(4, 2, 8, 0.92)', // Darker dim background
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: 'rgba(17, 13, 37, 0.92)', // Translucent cockpit glass
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.12)', // Subtle white shine outline
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.6,
    shadowRadius: 24,
    elevation: 12,
    overflow: 'hidden',
  },
  modalTopLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 5, // Thicker indicator stripe
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.textCyan,
    letterSpacing: 2,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 240, 255, 0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  titleDivider: {
    width: 60,
    height: 4,
    backgroundColor: Colors.primary,
    borderRadius: 2,
    marginTop: 12,
    marginBottom: 24,
  },
  pauseMenuButtonGroup: {
    width: '100%',
    gap: 12,
  },
  primaryModalButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.25)', // Inner border shine
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 5,
  },
  primaryModalButtonText: {
    color: Colors.background,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
  },
  secondaryModalButton: {
    backgroundColor: 'rgba(30, 24, 54, 0.3)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  secondaryModalButtonText: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  dangerModalButton: {
    backgroundColor: 'rgba(255, 49, 49, 0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 49, 49, 0.25)',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: Colors.danger,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  dangerModalButtonText: {
    color: Colors.danger,
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  gameOverSubTitle: {
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
  },
  finalScoreContainer: {
    backgroundColor: 'rgba(255, 199, 0, 0.04)', // Changed to gold theme overlay
    borderWidth: 1.5,
    borderColor: 'rgba(255, 199, 0, 0.25)', // Gold border
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 18,
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: Colors.warning,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  finalScoreLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 2,
  },
  finalScoreValue: {
    fontSize: 36,
    fontWeight: '900',
    color: Colors.warning,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
    textShadowColor: 'rgba(255, 199, 0, 0.45)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
});
