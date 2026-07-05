/**
 * Space Escape Runner - Theme Colors
 * 
 * This file defines the central color palette for the game.
 * Using a centralized constants file makes it easy to maintain UI styling
 * consistency across all components and screens.
 * 
 * Theme: Cyberpunk/Deep Space (Neon accents with dark background)
 */
export default {
  // Deep space backgrounds
  background: '#0B0816',      // Dark obsidian purple (main screen background)
  cardBackground: '#16122C',  // Slightly lighter purple for panels, lists, and modal bodies
  border: '#2C254A',          // Muted purple border for styling panel boundaries

  // Brand / Neon Highlight colors
  primary: '#00F0FF',         // Neon Cyan - Used for interactive primary buttons, highlights
  secondary: '#FF007A',       // Neon Pink/Magenta - Used for secondary CTAs, health bars, highlights
  accent: '#BD00FF',          // Neon Purple - Used for glowing overlays and special text
  warning: '#FFC700',         // Cosmic Yellow - Used for coins, scores, and warnings
  danger: '#FF3131',          // Laser Red - Used for game over states, damage, and obstacles
  success: '#39FF14',         // Plasma Green - Used for level complete, power-ups, and health recovery

  // Typography
  text: '#FFFFFF',            // Crisp White - For primary headings and buttons
  textMuted: '#8A85A5',       // Nebula Gray - For descriptions, secondary labels, and helper text
  textCyan: '#00F0FF',        // Cyan text for emphasis
  textPink: '#FF007A',        // Pink text for emphasis
};
