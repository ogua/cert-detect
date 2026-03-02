/**
 * History List Item Component
 */

import { StyleSheet, View, StyleProp, ViewStyle } from 'react-native';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';
import { formatTimestamp, formatConfidence, truncateText } from '@/utils/format';
import type { VerifyResponse } from '@/types/certificate';

interface HistoryItemProps {
  item: VerifyResponse;
  onPress: (item: VerifyResponse) => void;
  style?: StyleProp<ViewStyle>;
}

export function HistoryItem({ item, onPress, style }: HistoryItemProps) {
  const iconColor = useThemeColor({}, 'icon');

  // Get display name from certificate or use default
  const displayName = item.certificate?.holder || 'QR Scan';

  return (
    <Card
      style={[styles.container, style]}
      pressable
      onPress={() => onPress(item)}
    >
      <View style={styles.row}>
        <View style={styles.iconContainer}>
          <IconSymbol
            name="qrcode.viewfinder"
            size={24}
            color={iconColor}
          />
        </View>
        <View style={styles.content}>
          <View style={styles.topRow}>
            <ThemedText type="defaultSemiBold" style={styles.name}>
              {truncateText(displayName, 24)}
            </ThemedText>
            <Badge status={item.status} size="small" />
          </View>
          <View style={styles.bottomRow}>
            <ThemedText style={styles.confidence}>
              {formatConfidence(item.confidence)} confidence
            </ThemedText>
            <ThemedText style={styles.timestamp}>
              {formatTimestamp(item.timestamp)}
            </ThemedText>
          </View>
        </View>
        <IconSymbol
          name="chevron.right"
          size={16}
          color={iconColor}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  content: {
    flex: 1,
    marginRight: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 15,
    flex: 1,
    marginRight: 8,
  },
  confidence: {
    fontSize: 13,
    opacity: 0.6,
  },
  timestamp: {
    fontSize: 12,
    opacity: 0.5,
  },
});
