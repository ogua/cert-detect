/**
 * Confidence Score Meter Component
 */

import { StyleSheet, View, ViewStyle } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ProgressBar } from '@/components/ui/progress-bar';
import { formatConfidence } from '@/utils/format';
import type { VerificationStatusType } from '@/constants/verification';

interface ConfidenceMeterProps {
  confidence: number;
  status?: VerificationStatusType;
  showLabel?: boolean;
  style?: ViewStyle;
}

export function ConfidenceMeter({
  confidence,
  status,
  showLabel = true,
  style,
}: ConfidenceMeterProps) {
  return (
    <View style={[styles.container, style]}>
      {showLabel && (
        <View style={styles.labelRow}>
          <ThemedText style={styles.label}>Confidence</ThemedText>
          <ThemedText type="defaultSemiBold" style={styles.value}>
            {formatConfidence(confidence)}
          </ThemedText>
        </View>
      )}
      <ProgressBar
        progress={confidence}
        status={status}
        height={10}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 15,
    opacity: 0.7,
  },
  value: {
    fontSize: 18,
  },
});
