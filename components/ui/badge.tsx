/**
 * Status Badge Component
 */

import { StyleSheet, View, ViewStyle } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import {
  VerificationStatus,
  VerificationStatusLabels,
  VerificationStatusIcons,
} from '@/constants/verification';
import type { VerificationStatusType } from '@/constants/verification';

interface BadgeProps {
  status: VerificationStatusType;
  size?: 'small' | 'medium' | 'large';
  showIcon?: boolean;
  style?: ViewStyle;
}

const statusColors: Record<VerificationStatusType, string> = {
  valid: Colors.light.success,
  invalid: Colors.light.error,
  suspicious: Colors.light.warning,
};

export function Badge({
  status,
  size = 'medium',
  showIcon = true,
  style,
}: BadgeProps) {
  const color = statusColors[status];
  const label = VerificationStatusLabels[status];
  const iconName = VerificationStatusIcons[status];

  const sizeStyles = {
    small: { paddingVertical: 4, paddingHorizontal: 8 },
    medium: { paddingVertical: 6, paddingHorizontal: 12 },
    large: { paddingVertical: 8, paddingHorizontal: 16 },
  };

  const iconSizes = {
    small: 12,
    medium: 14,
    large: 18,
  };

  const fontSizes = {
    small: 11,
    medium: 13,
    large: 15,
  };

  return (
    <View
      style={[
        styles.badge,
        sizeStyles[size],
        { backgroundColor: `${color}20` },
        style,
      ]}
    >
      {showIcon && (
        <IconSymbol
          name={iconName as any}
          size={iconSizes[size]}
          color={color}
          style={styles.icon}
        />
      )}
      <ThemedText
        style={[
          styles.label,
          { color, fontSize: fontSizes[size] },
        ]}
      >
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  icon: {
    marginRight: 4,
  },
  label: {
    fontWeight: '600',
  },
});
