import React from 'react';
import { StyleSheet, View, Text, StatusBar } from 'react-native';
import Colors from '../constants/Colors';
import AnimatedButton from './AnimatedButton';

/**
 * ErrorBoundary - A React component boundary to catch rendering errors.
 * 
 * Production Rationale:
 * Unhandled JavaScript exceptions in React Native will crash and shut down the app instantly.
 * This class catches render exceptions, logs them to consoles, and renders a fallback cockpit UI
 * allowing users to reboot the system gracefully.
 */
export default class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // In production, you would upload this to an issue tracker (e.g. Sentry or Firebase Crashlytics)
    console.error('ErrorBoundary caught an unhandled rendering error:', error, errorInfo);
  }

  handleReset = () => {
    // Attempt system reboot recovery
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
          
          <View style={styles.content}>
            <Text style={styles.icon}>⚠️</Text>
            
            <Text style={styles.title}>SYSTEM CRITICAL</Text>
            <Text style={styles.subtitle}>NAVIGATION FAILURE DETECTED</Text>
            
            <View style={styles.divider} />
            
            <Text style={styles.message}>
              The ship's main telemetry system encountered an unexpected flight error. 
              Press below to reboot core systems and return to base.
            </Text>

            <AnimatedButton
              style={styles.rebootButton}
              scaleTo={0.94}
              onPress={this.handleReset}
              accessibilityLabel="Reboot Core Systems"
              accessibilityHint="Clears error flags and restarts the flight interface"
            >
              <Text style={styles.rebootText}>REBOOT CORE SYSTEMS</Text>
            </AnimatedButton>
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  content: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: 'rgba(255, 49, 49, 0.04)', // Cyberpunk alert red glass backing
    borderWidth: 1.5,
    borderColor: 'rgba(255, 49, 49, 0.25)',
    borderRadius: 22,
    padding: 28,
    alignItems: 'center',
    shadowColor: Colors.danger,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  icon: {
    fontSize: 50,
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.danger,
    letterSpacing: 2,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 1.5,
    marginTop: 4,
    textAlign: 'center',
  },
  divider: {
    width: 50,
    height: 3,
    backgroundColor: Colors.danger,
    borderRadius: 1.5,
    marginVertical: 18,
  },
  message: {
    fontSize: 13,
    color: Colors.text,
    textAlign: 'center',
    lineHeight: 18,
    opacity: 0.85,
    marginBottom: 28,
  },
  rebootButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  rebootText: {
    color: Colors.background,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
});
