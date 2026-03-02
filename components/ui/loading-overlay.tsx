/**
 * Full-screen Loading Overlay Component
 */

import { StyleSheet, View, Modal, ActivityIndicator } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ProgressBar } from './progress-bar';
import { useThemeColor } from '@/hooks/use-theme-color';

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
  progress?: number;
  showProgress?: boolean;
}

export function LoadingOverlay({
  visible,
  message = 'Processing...',
  progress,
  showProgress = false,
}: LoadingOverlayProps) {
  const tintColor = useThemeColor({}, 'tint');

  if (!visible) {
    return null;
  }

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <ThemedView style={styles.container}>
          <ActivityIndicator size="large" color={tintColor} />
          <ThemedText style={styles.message}>{message}</ThemedText>
          {showProgress && progress !== undefined && (
            <View style={styles.progressContainer}>
              <ProgressBar progress={progress} />
              <ThemedText style={styles.progressText}>
                {Math.round(progress)}%
              </ThemedText>
            </View>
          )}
        </ThemedView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    paddingVertical: 32,
    paddingHorizontal: 48,
    borderRadius: 16,
    alignItems: 'center',
    minWidth: 200,
  },
  message: {
    marginTop: 16,
    fontSize: 16,
    textAlign: 'center',
  },
  progressContainer: {
    marginTop: 16,
    width: 150,
    alignItems: 'center',
  },
  progressText: {
    marginTop: 8,
    fontSize: 14,
    opacity: 0.7,
  },
});
