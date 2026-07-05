/**
 * Collision Detection Utilities
 * 
 * This file contains geometric collision detection functions.
 * Using standard 2D AABB (Axis-Aligned Bounding Box) logic, we check if two 
 * rectangular objects intersect on the coordinates grid.
 */

/**
 * checkCollision - Checks if two rectangular boxes overlap on the screen.
 * 
 * Game Engineering Optimization (Y-Axis Short-Circuiting):
 * 1. In a vertical scrolling game, obstacles are spawned at the top and spend 
 *    90% of their lifespan falling down before reaching the player's height at the bottom.
 * 2. This means Y-axis overlap is false 90% of the time.
 * 3. By checking Y-axis overlap first and short-circuiting, we immediately abort the check 
 *    for almost every obstacle on almost every frame, completely skipping X-axis overlap math!
 * 4. This avoids variable allocation and saves significant CPU cycles over 60fps game loops.
 * 
 * @param {object} rect1 - Object 1 with properties { x, y, width, height }
 * @param {object} rect2 - Object 2 with properties { x, y, width, height }
 * @returns {boolean} - True if colliding, false otherwise.
 */
export function checkCollision(rect1, rect2) {
  return (
    // Check Y-axis overlap first (fails 90% of the time, short-circuiting X checks)
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y &&
    // Check X-axis overlap only if Y-axis overlaps
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x
  );
}
