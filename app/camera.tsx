/**
 * Camera Screen - QR Code Scanner
 */

import { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Animated,
  Vibration,
} from 'react-native';
import { router } from 'expo-router';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { Audio } from 'expo-av';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { verifyCertificateByQR } from '@/services/api/certificate';
import { useVerificationStore } from '@/stores/verification-store';
import { ApiError } from '@/services/api/client';

type ScanStatus = 'scanning' | 'captured' | 'verifying' | 'success' | 'error';

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [status, setStatus] = useState<ScanStatus>('scanning');
  const [statusMessage, setStatusMessage] = useState('Point camera at QR code');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resultData, setResultData] = useState<{
    isValid: boolean;
    holder?: string;
    confidence?: number;
  } | null>(null);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const scanLineAnim = useRef(new Animated.Value(0)).current;
  const { addToHistory } = useVerificationStore();

  // Pulse animation for status indicator
  useEffect(() => {
    if (status === 'scanning') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [status]);

  // Scan line animation
  useEffect(() => {
    if (status === 'scanning') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanLineAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(scanLineAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [status]);

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission]);

  const playFeedback = async () => {
    // Vibrate for tactile feedback
    Vibration.vibrate([0, 80, 50, 80]); // Pattern: wait, vibrate, wait, vibrate

    // Try to play beep sound if available
    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
      });
      // Use a system-like beep frequency
      // Since we don't have a beep file, we rely on vibration
    } catch {
      // Vibration already handles feedback
    }
  };

  const handleBarCodeScanned = async (result: BarcodeScanningResult) => {
    if (status !== 'scanning') return;

    console.log('========================================');
    console.log('[CAMERA] QR CODE SCANNED');
    console.log('========================================');
    console.log('[CAMERA] Barcode type:', result.type);
    console.log('[CAMERA] Barcode data:', result.data);
    console.log('[CAMERA] Barcode bounds:', JSON.stringify(result.bounds));

    // Immediately show captured feedback
    setStatus('captured');
    setStatusMessage('QR Code Captured!');

    // Play feedback (vibration)
    await playFeedback();

    // Short delay to show captured state
    await new Promise(resolve => setTimeout(resolve, 500));

    // Start verification
    console.log('[CAMERA] Starting verification...');
    setStatus('verifying');
    setStatusMessage('Verifying certificate...');

    try {
      const response = await verifyCertificateByQR(result.data);

      console.log('[CAMERA] Verification successful!');
      console.log('[CAMERA] Response:', JSON.stringify(response, null, 2));

      // Add to history
      addToHistory(response);

      if (response.status === 'valid') {
        console.log('[CAMERA] Certificate is VALID');
        setStatus('success');
        setStatusMessage('Certificate Verified!');
        setResultData({
          isValid: true,
          holder: response.certificate?.holder,
          confidence: response.confidence,
        });
      } else {
        console.log('[CAMERA] Certificate is INVALID');
        console.log('[CAMERA] Reason:', response.reason);
        setStatus('error');
        setStatusMessage('Invalid Certificate');
        setResultData({
          isValid: false,
          confidence: response.confidence,
        });
        setErrorMessage(response.reason || 'Certificate could not be verified');
      }

      // Navigate to result after showing status
      setTimeout(() => {
        console.log('[CAMERA] Navigating to result screen:', `/verify/${response.id}`);
        router.replace(`/verify/${response.id}` as any);
      }, 1500);

    } catch (error) {
      console.log('========================================');
      console.log('[CAMERA] VERIFICATION ERROR');
      console.log('========================================');
      console.log('[CAMERA] Error type:', error?.constructor?.name);
      console.log('[CAMERA] Error:', error);

      setStatus('error');
      if (error instanceof ApiError) {
        console.log('[CAMERA] ApiError code:', error.code);
        console.log('[CAMERA] ApiError message:', error.message);
        setStatusMessage('Verification Failed');
        setErrorMessage(error.message);
      } else {
        console.log('[CAMERA] Unknown error type');
        setStatusMessage('Connection Error');
        setErrorMessage('Please check your internet connection');
      }

      // Allow retry after 3 seconds
      setTimeout(() => {
        console.log('[CAMERA] Resetting for retry...');
        setStatus('scanning');
        setStatusMessage('Point camera at QR code');
        setErrorMessage(null);
        setResultData(null);
      }, 3000);
    }
  };

  const handleClose = () => {
    router.back();
  };

  const handleRetry = () => {
    setStatus('scanning');
    setStatusMessage('Point camera at QR code');
    setErrorMessage(null);
    setResultData(null);
  };

  const getStatusColor = () => {
    switch (status) {
      case 'scanning':
        return '#FFFFFF';
      case 'captured':
        return '#3B82F6';
      case 'verifying':
        return '#F59E0B';
      case 'success':
        return '#22C55E';
      case 'error':
        return '#EF4444';
      default:
        return '#FFFFFF';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'scanning':
        return 'qrcode.viewfinder';
      case 'captured':
        return 'checkmark.circle.fill';
      case 'verifying':
        return 'arrow.triangle.2.circlepath';
      case 'success':
        return 'checkmark.seal.fill';
      case 'error':
        return 'xmark.circle.fill';
      default:
        return 'qrcode.viewfinder';
    }
  };

  if (!permission) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText style={styles.loadingText}>
          Requesting camera permission...
        </ThemedText>
      </ThemedView>
    );
  }

  if (!permission.granted) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.permissionContainer}>
          <IconSymbol
            name="camera.fill"
            size={48}
            color="#FFFFFF"
            style={styles.permissionIcon}
          />
          <ThemedText type="subtitle" style={styles.permissionTitle}>
            Camera Access Required
          </ThemedText>
          <ThemedText style={styles.permissionText}>
            We need camera access to scan QR codes on certificates.
          </ThemedText>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={requestPermission}
          >
            <ThemedText style={styles.permissionButtonText}>
              Grant Permission
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleClose}>
            <ThemedText style={styles.cancelText}>Cancel</ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>
    );
  }

  const scanLineTranslate = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 220],
  });

  return (
    <View style={styles.container}>
      {/* Camera - No children to avoid warning */}
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={flashEnabled}
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
        onBarcodeScanned={status === 'scanning' ? handleBarCodeScanned : undefined}
      />

      {/* Overlay UI - Absolute positioned */}
      <View style={styles.overlayContainer}>
        {/* Header Controls */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={handleClose}
          >
            <IconSymbol name="xmark" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setFlashEnabled(!flashEnabled)}
          >
            <IconSymbol
              name={flashEnabled ? 'bolt.fill' : 'bolt.slash.fill'}
              size={24}
              color="#FFFFFF"
            />
          </TouchableOpacity>
        </View>

        {/* Scanner Frame */}
        <View style={styles.scannerSection}>
          <View style={[styles.scanArea, { borderColor: getStatusColor() }]}>
            {/* Corner markers */}
            <View style={[styles.corner, styles.topLeft, { borderColor: getStatusColor() }]} />
            <View style={[styles.corner, styles.topRight, { borderColor: getStatusColor() }]} />
            <View style={[styles.corner, styles.bottomLeft, { borderColor: getStatusColor() }]} />
            <View style={[styles.corner, styles.bottomRight, { borderColor: getStatusColor() }]} />

            {/* Animated scan line */}
            {status === 'scanning' && (
              <Animated.View
                style={[
                  styles.scanLine,
                  {
                    transform: [{ translateY: scanLineTranslate }],
                  },
                ]}
              />
            )}

            {/* Center icon for non-scanning states */}
            {status !== 'scanning' && (
              <View style={styles.centerIconContainer}>
                <IconSymbol
                  name={getStatusIcon() as any}
                  size={64}
                  color={getStatusColor()}
                />
              </View>
            )}
          </View>
        </View>

        {/* Status Panel */}
        <View style={styles.statusPanel}>
          {/* Status Indicator */}
          <Animated.View
            style={[
              styles.statusIndicator,
              {
                backgroundColor: getStatusColor(),
                transform: [{ scale: status === 'scanning' ? pulseAnim : 1 }],
              },
            ]}
          >
            <IconSymbol
              name={getStatusIcon() as any}
              size={24}
              color="#000000"
            />
          </Animated.View>

          {/* Status Text */}
          <ThemedText style={[styles.statusText, { color: getStatusColor() }]}>
            {statusMessage}
          </ThemedText>

          {/* Result Info */}
          {resultData && (
            <View style={styles.resultInfo}>
              {resultData.isValid && resultData.holder && (
                <ThemedText style={styles.holderText}>
                  {resultData.holder}
                </ThemedText>
              )}
              {resultData.confidence !== undefined && (
                <ThemedText style={styles.confidenceText}>
                  {resultData.confidence}% confidence
                </ThemedText>
              )}
            </View>
          )}

          {/* Error Message */}
          {errorMessage && (
            <ThemedText style={styles.errorText}>
              {errorMessage}
            </ThemedText>
          )}

          {/* Retry Button */}
          {status === 'error' && (
            <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
              <IconSymbol name="arrow.clockwise" size={18} color="#FFFFFF" />
              <ThemedText style={styles.retryText}>Try Again</ThemedText>
            </TouchableOpacity>
          )}

          {/* Verifying Spinner */}
          {status === 'verifying' && (
            <View style={styles.verifyingContainer}>
              <View style={styles.spinner} />
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  overlayContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scannerSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanArea: {
    width: 250,
    height: 250,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 12,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 12,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 12,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 12,
  },
  scanLine: {
    position: 'absolute',
    top: 15,
    left: 15,
    right: 15,
    height: 2,
    backgroundColor: '#3B82F6',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  centerIconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusPanel: {
    alignItems: 'center',
    paddingBottom: 60,
    paddingHorizontal: 20,
  },
  statusIndicator: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  resultInfo: {
    alignItems: 'center',
    marginTop: 8,
  },
  holderText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  confidenceText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
  },
  errorText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 20,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    marginTop: 16,
    gap: 8,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  verifyingContainer: {
    marginTop: 16,
  },
  spinner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderTopColor: '#F59E0B',
  },
  loadingText: {
    color: '#FFFFFF',
    textAlign: 'center',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  permissionIcon: {
    marginBottom: 24,
  },
  permissionTitle: {
    color: '#FFFFFF',
    marginBottom: 12,
    textAlign: 'center',
  },
  permissionText: {
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  permissionButton: {
    backgroundColor: '#0a7ea4',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 16,
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 16,
  },
});
