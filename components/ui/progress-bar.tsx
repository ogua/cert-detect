/**
 * Animated Progress Bar Component
 */

import { StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Colors } from '@/constants/theme';
import type { VerificationStatusType } from '@/constants/verification';

interface ProgressBarProps {
  progress: number; // 0-100
  status?: VerificationStatusType;
  height?: number;
  style?: ViewStyle;
  animated?: boolean;
}

const statusColors: Record<VerificationStatusType, string> = {
  valid: Colors.light.success,
  invalid: Colors.light.error,
  suspicious: Colors.light.warning,
};

export function ProgressBar({
  progress,
  status,
  height = 8,
  style,
  animated = true,
}: ProgressBarProps) {
  const tintColor = useThemeColor({}, 'tint');
  const backgroundColor = useThemeColor({}, 'cardBorder');

  const fillColor = status ? statusColors[status] : tintColor;
  const clampedProgress = Math.max(0, Math.min(100, progress));

  const animatedStyle = useAnimatedStyle(() => {
    return {
      width: animated
        ? withTiming(`${clampedProgress}%`, {
            duration: 300,
            easing: Easing.out(Easing.cubic),
          })
        : `${clampedProgress}%`,
    };
  });

  return (
    <View
      style={[
        styles.track,
        { height, backgroundColor, borderRadius: height / 2 },
        style,
      ]}
    >
      <Animated.View
        style={[
          styles.fill,
          { backgroundColor: fillColor, borderRadius: height / 2 },
          animatedStyle,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
