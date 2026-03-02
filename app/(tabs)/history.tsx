/**
 * History Screen - Past Verifications
 */

import { StyleSheet, View, FlatList, Alert } from 'react-native';
import { router } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { HistoryItem } from '@/components/certificate/history-item';
import { Button } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useHistory } from '@/hooks/use-history';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { VerifyResponse } from '@/types/certificate';

export default function HistoryScreen() {
  const { history, clearAll, isEmpty } = useHistory();
  const iconColor = useThemeColor({}, 'icon');

  const handleItemPress = (item: VerifyResponse) => {
    router.push(`/verify/${item.id}` as any);
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to delete all verification history? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: clearAll,
        },
      ]
    );
  };

  if (isEmpty) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.emptyState}>
          <View style={styles.emptyIconContainer}>
            <IconSymbol
              name="doc.fill"
              size={48}
              color={iconColor}
            />
          </View>
          <ThemedText type="subtitle" style={styles.emptyTitle}>
            No verifications yet
          </ThemedText>
          <ThemedText style={styles.emptyDescription}>
            Scan a QR code or upload a document to get started.
          </ThemedText>
          <Button
            title="Verify Certificate"
            onPress={() => router.push('/(tabs)' as any)}
            style={styles.emptyButton}
          />
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title">History</ThemedText>
        <ThemedText style={styles.count}>
          {history.length} verification{history.length !== 1 ? 's' : ''}
        </ThemedText>
      </View>

      <FlatList
        data={history}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <HistoryItem
            item={item}
            onPress={handleItemPress}
            style={styles.listItem}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />

      <View style={styles.footer}>
        <Button
          title="Clear History"
          variant="destructive"
          onPress={handleClearHistory}
          icon={
            <IconSymbol
              name="trash.fill"
              size={18}
              color="#FFFFFF"
            />
          }
        />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  count: {
    marginTop: 4,
    opacity: 0.6,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  listItem: {
    marginBottom: 0,
  },
  separator: {
    height: 10,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.2)',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyDescription: {
    textAlign: 'center',
    opacity: 0.6,
    lineHeight: 22,
    marginBottom: 24,
  },
  emptyButton: {
    minWidth: 200,
  },
});
