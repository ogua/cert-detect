/**
 * Verification Status Hero Component
 */

import { StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withDelay,
  FadeIn,
  SlideInUp,
} from 'react-native-reanimated';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import {
  VerificationStatusLabels,
  VerificationStatusIcons,
} from '@/constants/verification';
import type { VerificationStatusType } from '@/constants/verification';

interface VerificationStatusProps {
  status: VerificationStatusType;
  animated?: boolean;
  style?: ViewStyle;
}

const statusColors: Record<VerificationStatusType, string> = {
  valid: Colors.light.success,
  invalid: Colors.light.error,
  suspicious: Colors.light.warning,
};

export function VerificationStatus({
  status,
  animated = true,
  style,
}: VerificationStatusProps) {
  const color = statusColors[status];
  const label = VerificationStatusLabels[status];
  const iconName = VerificationStatusIcons[status];

  const AnimatedContainer = animated ? Animated.View : View;
  const enteringAnimation = animated ? FadeIn.duration(400) : undefined;

  return (
    <AnimatedContainer
      entering={enteringAnimation}
      style={[styles.container, style]}
    >
      <View style={[styles.iconCircle, { backgroundColor: `${color}15` }]}>
        <IconSymbol
          name={iconName as any}
          size={64}
          color={color}
        />
      </View>
      <ThemedText
        style={[styles.label, { color }]}
        type="title"
      >
        {label.toUpperCase()}
      </ThemedText>
    </AnimatedContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  label: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 2,
  },
});
