/**
 * Verification Result Screen
 */

import { StyleSheet, View, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useHistory } from '@/hooks/use-history';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatFullTimestamp } from '@/utils/format';
import { downloadReport } from '@/services/api/certificate';
import { useState } from 'react';

export default function VerifyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getItem } = useHistory();
  const [downloading, setDownloading] = useState(false);
  const tintColor = useThemeColor({}, 'tint');
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();

  const result = getItem(id);

  if (!result) {
    return (
      <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.errorContainer}>
          <IconSymbol name="exclamationmark.triangle.fill" size={48} color="#F59E0B" />
          <ThemedText type="subtitle" style={styles.errorTitle}>
            Result not found
          </ThemedText>
          <ThemedText style={styles.errorText}>
            This verification result may have been deleted.
          </ThemedText>
          <Button
            title="Go Back"
            onPress={() => router.back()}
            style={styles.errorButton}
          />
        </View>
      </ThemedView>
    );
  }

  const handleDownloadReport = async () => {
    if (!result.certificate?.id) {
      Alert.alert('Error', 'Certificate ID not available');
      return;
    }

    setDownloading(true);
    try {
      const blob = await downloadReport(result.certificate.id);

      // Save to file system
      const filename = `verification-report-${result.certificate.id}.pdf`;
      const file = new File(Paths.cache, filename);

      // Convert blob to ArrayBuffer and write
      const arrayBuffer = await blob.arrayBuffer();
      await file.write(new Uint8Array(arrayBuffer));

      // Share the file
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Save Verification Report',
        });
      } else {
        Alert.alert('Success', `Report saved to ${filename}`);
      }
    } catch (error) {
      console.error('Report download error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to download report. Please try again.';
      Alert.alert('Error', errorMessage);
    } finally {
      setDownloading(false);
    }
  };

  const isValid = result.status === 'valid';
  const statusColor = isValid ? '#22C55E' : '#EF4444';
  const statusBgColor = isValid ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)';
  const cert = result.certificate;

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <Stack.Screen options={{ headerShown: false }} />

      {/* Custom Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <IconSymbol name="chevron.left" size={24} color={tintColor} />
        </TouchableOpacity>
        <ThemedText type="defaultSemiBold" style={styles.headerTitle}>
          Verification Result
        </ThemedText>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Hero */}
        <View style={styles.statusHero}>
          <View style={[styles.statusIconCircle, { backgroundColor: statusBgColor }]}>
            <IconSymbol
              name={isValid ? 'checkmark.seal.fill' : 'xmark.seal.fill'}
              size={72}
              color={statusColor}
            />
          </View>
          <ThemedText style={[styles.statusLabel, { color: statusColor }]}>
            {isValid ? 'VERIFIED' : 'INVALID'}
          </ThemedText>
          <ThemedText style={styles.statusSubtitle}>
            {isValid ? 'This certificate is authentic' : 'This certificate could not be verified'}
          </ThemedText>
        </View>

        {/* Confidence Score */}
        <View style={styles.confidenceSection}>
          <View style={[styles.confidenceBar, { backgroundColor: statusBgColor }]}>
            <View
              style={[
                styles.confidenceFill,
                {
                  backgroundColor: statusColor,
                  width: `${result.confidence}%`,
                },
              ]}
            />
          </View>
          <ThemedText style={styles.confidenceText}>
            {result.confidence}% Confidence
          </ThemedText>
        </View>

        {/* Result Info */}
        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoIconContainer}>
              <IconSymbol name="clock.fill" size={16} color={tintColor} />
            </View>
            <View style={styles.infoContent}>
              <ThemedText style={styles.infoLabel}>Verified At</ThemedText>
              <ThemedText type="defaultSemiBold">{formatFullTimestamp(result.timestamp)}</ThemedText>
            </View>
          </View>
          {result.reason && (
            <View style={[styles.infoRow, { marginTop: 8 }]}>
              <View style={styles.infoIconContainer}>
                <IconSymbol name="info.circle.fill" size={16} color={statusColor} />
              </View>
              <View style={styles.infoContent}>
                <ThemedText style={styles.infoLabel}>Reason</ThemedText>
                <ThemedText type="defaultSemiBold">{result.reason}</ThemedText>
              </View>
            </View>
          )}
        </Card>

        {/* Certificate Details (if valid) */}
        {cert && (
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Certificate Details
            </ThemedText>
            <Card style={styles.detailsCard}>
              <View style={styles.detailRow}>
                <IconSymbol name="person.fill" size={18} color={tintColor} />
                <View style={styles.detailContent}>
                  <ThemedText style={styles.detailLabel}>Certificate Holder</ThemedText>
                  <ThemedText type="defaultSemiBold" style={styles.detailValue}>
                    {cert.holder}
                  </ThemedText>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.detailRow}>
                <IconSymbol name="building.2.fill" size={18} color={tintColor} />
                <View style={styles.detailContent}>
                  <ThemedText style={styles.detailLabel}>Institution</ThemedText>
                  <ThemedText type="defaultSemiBold" style={styles.detailValue}>
                    {cert.institution}
                  </ThemedText>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.detailRow}>
                <IconSymbol name="book.fill" size={18} color={tintColor} />
                <View style={styles.detailContent}>
                  <ThemedText style={styles.detailLabel}>Program</ThemedText>
                  <ThemedText type="defaultSemiBold" style={styles.detailValue}>
                    {cert.program}
                  </ThemedText>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.detailRowDouble}>
                <View style={styles.detailHalf}>
                  <ThemedText style={styles.detailLabel}>Year Admitted</ThemedText>
                  <ThemedText type="defaultSemiBold">{cert.year_admitted}</ThemedText>
                </View>
                <View style={styles.detailHalf}>
                  <ThemedText style={styles.detailLabel}>Year Completed</ThemedText>
                  <ThemedText type="defaultSemiBold">{cert.year_completed}</ThemedText>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.detailRow}>
                <IconSymbol name="calendar" size={18} color={tintColor} />
                <View style={styles.detailContent}>
                  <ThemedText style={styles.detailLabel}>Date Issued</ThemedText>
                  <ThemedText type="defaultSemiBold" style={styles.detailValue}>
                    {formatFullTimestamp(cert.issued_at)}
                  </ThemedText>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.detailRow}>
                <IconSymbol name="number" size={18} color={tintColor} />
                <View style={styles.detailContent}>
                  <ThemedText style={styles.detailLabel}>Certificate Number</ThemedText>
                  <ThemedText type="defaultSemiBold" style={styles.certNumber}>
                    {cert.certificate_number}
                  </ThemedText>
                </View>
              </View>
            </Card>
          </View>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          {result.certificate?.id && (
            <Button
              title="Download PDF Report"
              onPress={handleDownloadReport}
              loading={downloading}
              icon={
                <IconSymbol
                  name="arrow.down.doc.fill"
                  size={18}
                  color="#FFFFFF"
                />
              }
              style={styles.actionButton}
            />
          )}
          <Button
            title="Scan Another Certificate"
            variant="secondary"
            onPress={() => router.replace('/(tabs)' as any)}
            icon={
              <IconSymbol
                name="qrcode.viewfinder"
                size={18}
                color={tintColor}
              />
            }
            style={styles.actionButton}
          />
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
  },
  headerTitle: {
    fontSize: 17,
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  statusHero: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  statusIconCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  statusLabel: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 3,
    marginBottom: 8,
  },
  statusSubtitle: {
    fontSize: 15,
    opacity: 0.6,
    textAlign: 'center',
  },
  confidenceSection: {
    marginBottom: 24,
    alignItems: 'center',
  },
  confidenceBar: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
    overflow: 'hidden',
  },
  confidenceFill: {
    height: '100%',
    borderRadius: 4,
  },
  confidenceText: {
    fontSize: 14,
    opacity: 0.7,
  },
  infoCard: {
    marginBottom: 24,
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    opacity: 0.5,
    marginBottom: 2,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  detailsCard: {
    padding: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  detailContent: {
    flex: 1,
    marginLeft: 12,
  },
  detailLabel: {
    fontSize: 12,
    opacity: 0.5,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 15,
  },
  detailRowDouble: {
    flexDirection: 'row',
    paddingVertical: 12,
  },
  detailHalf: {
    flex: 1,
    paddingLeft: 30,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(128, 128, 128, 0.15)',
    marginLeft: 30,
  },
  certNumber: {
    fontFamily: 'monospace',
    fontSize: 14,
    letterSpacing: 1,
  },
  actions: {
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    width: '100%',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorTitle: {
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    opacity: 0.6,
    textAlign: 'center',
    marginBottom: 24,
  },
  errorButton: {
    minWidth: 150,
  },
});
