/**
 * Home Screen - Certificate Verification (Scan Only)
 */

import { HistoryItem } from '@/components/certificate/history-item';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useHistory } from '@/hooks/use-history';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { VerifyResponse } from '@/types/certificate';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Dimensions, StyleSheet, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const { recentHistory, isEmpty: historyEmpty } = useHistory();
  const tintColor = useThemeColor({}, 'tint');
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const handleScanPress = () => {
    router.push('/camera' as any);
  };

  const handleHistoryItemPress = (item: VerifyResponse) => {
    router.push(`/verify/${item.id}` as any);
  };

  return (
    <ThemedView style={styles.container}>
      {/* Header Section */}
      <View style={styles.header}>
        <View style={[styles.logoContainer, { backgroundColor: `${tintColor}15` }]}>
          <Image
            source={require('@/assets/images/icon.png')}
            style={styles.logo}
            contentFit="contain"
          />
        </View>
        <ThemedText type="title" style={styles.title}>
          TrustCert
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          Instant certificate authentication
        </ThemedText>
      </View>

      {/* Main Scan Button */}
      <View style={styles.scanSection}>
        <TouchableOpacity
          style={styles.scanButton}
          onPress={handleScanPress}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={isDark ? ['#0ea5e9', '#0284c7'] : ['#0ea5e9', '#0369a1']}
            style={styles.scanButtonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.scanIconContainer}>
              <IconSymbol
                name="qrcode.viewfinder"
                size={64}
                color="#FFFFFF"
              />
            </View>
            <ThemedText style={styles.scanButtonTitle}>
              Scan QR Code
            </ThemedText>
            <ThemedText style={styles.scanButtonSubtitle}>
              Point your camera at the certificate QR code
            </ThemedText>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.features}>
          <View style={styles.featureItem}>
            <IconSymbol name="bolt.fill" size={16} color={tintColor} />
            <ThemedText style={styles.featureText}>Instant</ThemedText>
          </View>
          <View style={styles.featureDot} />
          <View style={styles.featureItem}>
            <IconSymbol name="lock.fill" size={16} color={tintColor} />
            <ThemedText style={styles.featureText}>Secure</ThemedText>
          </View>
          <View style={styles.featureDot} />
          <View style={styles.featureItem}>
            <IconSymbol name="checkmark.shield.fill" size={16} color={tintColor} />
            <ThemedText style={styles.featureText}>Verified</ThemedText>
          </View>
        </View>
      </View>

      {/* Recent Verifications */}
      {!historyEmpty && (
        <View style={styles.historySection}>
          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Recent
            </ThemedText>
            <TouchableOpacity onPress={() => router.push('/(tabs)/history' as any)}>
              <ThemedText style={[styles.viewAll, { color: tintColor }]}>
                View All
              </ThemedText>
            </TouchableOpacity>
          </View>
          <View style={styles.historyList}>
            {recentHistory.slice(0, 2).map(item => (
              <HistoryItem
                key={item.id}
                item={item}
                onPress={handleHistoryItemPress}
              />
            ))}
          </View>
        </View>
      )}

      {/* Empty State Hint */}
      {historyEmpty && (
        <View style={styles.emptyHint}>
          <ThemedText style={styles.emptyHintText}>
            Scan your first certificate to see verification history here
          </ThemedText>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    paddingTop: 60,
    marginBottom: 32,
  },
  logoContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  logo: {
    width: 44,
    height: 44,
  },
  title: {
    fontSize: 28,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.6,
  },
  scanSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  scanButton: {
    width: width - 40,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#0ea5e9',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  scanButtonGradient: {
    paddingVertical: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  scanIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  scanButtonTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  scanButtonSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  features: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  featureText: {
    fontSize: 13,
    opacity: 0.7,
  },
  featureDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(128, 128, 128, 0.4)',
  },
  historySection: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
  },
  viewAll: {
    fontSize: 14,
    fontWeight: '500',
  },
  historyList: {
    gap: 10,
  },
  emptyHint: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyHintText: {
    fontSize: 14,
    opacity: 0.5,
    textAlign: 'center',
    lineHeight: 22,
  },
});
