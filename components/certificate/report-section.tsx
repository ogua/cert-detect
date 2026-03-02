/**
 * Collapsible Report Section Component
 */

import { useState } from 'react';
import { StyleSheet, View, TouchableOpacity, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
  useDerivedValue,
} from 'react-native-reanimated';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Colors } from '@/constants/theme';

interface ReportSectionProps {
  title: string;
  icon: string;
  status?: 'success' | 'error' | 'warning' | 'neutral';
  children: React.ReactNode;
  defaultOpen?: boolean;
  style?: ViewStyle;
}

const statusColors = {
  success: Colors.light.success,
  error: Colors.light.error,
  warning: Colors.light.warning,
  neutral: undefined,
};

export function ReportSection({
  title,
  icon,
  status = 'neutral',
  children,
  defaultOpen = false,
  style,
}: ReportSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const textColor = useThemeColor({}, 'text');
  const borderColor = useThemeColor({}, 'cardBorder');
  const statusColor = statusColors[status];

  const rotation = useDerivedValue(() => {
    return withTiming(isOpen ? 90 : 0, { duration: 200 });
  });

  const animatedChevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <ThemedView style={[styles.container, { borderColor }, style]}>
      <TouchableOpacity
        onPress={() => setIsOpen(!isOpen)}
        style={styles.header}
        activeOpacity={0.7}
      >
        <View style={styles.headerLeft}>
          <IconSymbol
            name={icon as any}
            size={20}
            color={statusColor || textColor}
          />
          <ThemedText type="defaultSemiBold" style={styles.title}>
            {title}
          </ThemedText>
        </View>
        <View style={styles.headerRight}>
          {status !== 'neutral' && statusColor && (
            <IconSymbol
              name={
                status === 'success'
                  ? 'checkmark.circle.fill'
                  : status === 'error'
                  ? 'xmark.circle.fill'
                  : 'exclamationmark.triangle.fill'
              }
              size={18}
              color={statusColor}
              style={styles.statusIcon}
            />
          )}
          <Animated.View style={animatedChevronStyle}>
            <IconSymbol
              name="chevron.right"
              size={16}
              color={textColor}
            />
          </Animated.View>
        </View>
      </TouchableOpacity>
      {isOpen && (
        <View style={styles.content}>
          {children}
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 15,
  },
  statusIcon: {
    marginRight: 8,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 0,
  },
});
