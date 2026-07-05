/**
 * Space Escape Runner - Game Configurations
 * 
 * This file contains adjustable parameters that control game physics,
 * speeds, difficulty scaling, and high score storage keys.
 * Keeping these parameters in a single configuration file makes it very easy
 * to tune and balance the game later.
 */
export default {
  // Storage Keys
  STORAGE_KEYS: {
    HIGH_SCORE: '@space_escape_high_score',
  },

  // Physics & Movement
  PHYSICS: {
    GRAVITY: 0.6,             // Downward force acting on the runner (pixels per frame^2)
    JUMP_FORCE: -12,          // Upward velocity applied when jumping (negative moves up in screen space)
    RUN_SPEED_INITIAL: 5,     // Initial speed at which obstacles move towards the player
    RUN_SPEED_MAX: 15,        // Hard limit on game speed to keep it playable
    SPEED_INCREMENT: 0.05,    // How much speed increases per second (adds difficulty over time)
  },

  // Gameplay Settings
  GAMEPLAY: {
    INITIAL_LIVES: 3,         // Starting life pool
    SPAWN_INTERVAL: 1800,     // Time (ms) between obstacle spawns
    COIN_SPAWN_CHANCE: 0.4,   // 40% chance to spawn a coin instead of or along with obstacles
    POINTS_PER_SECOND: 10,    // Points awarded to score just for staying alive
    POINTS_PER_COIN: 50,      // Bonus points awarded for collecting a space coin
  },

  // Canvas / Arena Dimensions (Reference coordinates)
  // Scaling relative to screen dimensions will be handled in hooks/utils
  ARENA: {
    GROUND_HEIGHT: 80,        // Height of the ground surface (pixels)
    PLAYER_WIDTH: 40,         // Width of player hit box
    PLAYER_HEIGHT: 50,        // Height of player hit box
    OBSTACLE_WIDTH: 30,       // Standard obstacle width
    OBSTACLE_HEIGHT: 40,      // Standard obstacle height
  }
};
