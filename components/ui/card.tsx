/**
 * Themed Card Component
 */

import {
  StyleSheet,
  Pressable,
  PressableProps,
  View,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { useThemeColor } from '@/hooks/use-theme-color';

interface CardProps extends Omit<PressableProps, 'style'> {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  pressable?: boolean;
}

export function Card({
  children,
  style,
  pressable = false,
  onPress,
  ...props
}: CardProps) {
  const backgroundColor = useThemeColor({}, 'cardBackground');
  const borderColor = useThemeColor({}, 'cardBorder');

  const cardStyle = [
    styles.card,
    { backgroundColor, borderColor },
    style,
  ];

  if (pressable || onPress) {
    return (
      <Pressable
        style={({ pressed }) => [
          ...cardStyle,
          pressed && styles.pressed,
        ]}
        onPress={onPress}
        {...props}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  pressed: {
    opacity: 0.8,
  },
});
