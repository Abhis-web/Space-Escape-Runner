import React, { useRef } from 'react';
import { TouchableOpacity, Animated, StyleSheet } from 'react-native';

/**
 * AnimatedButton - A reusable, spring-scaling interactive button.
 * 
 * Performance Design:
 * - Wrapped in React.memo to ensure it only renders if props (style, callbacks) change.
 * - Combined with useCallback references in parent screens, this prevents ALL buttons 
 *   from running React execution cycles during active 60fps frame repaints.
 * 
 * Accessibility Design:
 * - Maps `accessibilityLabel`, `accessibilityHint`, and `accessibilityRole` to make buttons
 *   usable for TalkBack and VoiceOver screen readers.
 */
function AnimatedButton({
  children,
  onPress,
  onPressIn,
  onPressOut,
  scaleTo = 0.94,
  style,
  activeOpacity = 0.8,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  accessibilityRole = 'button',
}) {
  // Animated value tracking the button's scale factor
  const buttonScale = useRef(new Animated.Value(1)).current;

  // Triggered when the button is pressed down
  const handlePressIn = (event) => {
    if (disabled) return;
    
    // Animate scale down smoothly (spring transition)
    Animated.spring(buttonScale, {
      toValue: scaleTo,
      friction: 4,      // Bounce control
      tension: 45,      // Speed control
      useNativeDriver: true,
    }).start();

    // Call optional callback prop
    if (onPressIn) onPressIn(event);
  };

  // Triggered when the button is released
  const handlePressOut = (event) => {
    if (disabled) return;

    // Return scale back to normal (1.0)
    Animated.spring(buttonScale, {
      toValue: 1.0,
      friction: 4,
      tension: 45,
      useNativeDriver: true,
    }).start();

    // Call optional callback prop
    if (onPressOut) onPressOut(event);
  };

  return (
    <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
      <TouchableOpacity
        style={[styles.baseButton, style, disabled && styles.baseDisabled]}
        activeOpacity={activeOpacity}
        disabled={disabled}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessible={true}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityRole={accessibilityRole}
        accessibilityState={{ disabled }}
      >
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  baseButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  baseDisabled: {
    opacity: 0.6,
  },
});

// Wrap with React.memo to prevent unnecessary component tree reconciliation during 60fps game loops.
export default React.memo(AnimatedButton);
