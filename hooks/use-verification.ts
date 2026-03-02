/**
 * Custom hook for certificate verification logic (QR scan only)
 */

import { useCallback } from 'react';
import { router } from 'expo-router';
import { useVerificationStore } from '@/stores/verification-store';
import { verifyCertificateByQR } from '@/services/api/certificate';
import type { VerificationError } from '@/types/certificate';
import { ApiError } from '@/services/api/client';

interface UseVerificationReturn {
  verifyQRCode: (data: string) => Promise<void>;
  isLoading: boolean;
  error: VerificationError | null;
  reset: () => void;
}

export function useVerification(): UseVerificationReturn {
  const {
    current,
    startVerification,
    setVerifying,
    setResult,
    setError,
    reset,
    addToHistory,
  } = useVerificationStore();

  const handleError = useCallback((error: unknown) => {
    if (error instanceof ApiError) {
      setError({
        code: error.code,
        message: error.message,
        status: error.status,
      });
    } else {
      setError({
        code: 'NETWORK',
        message: 'An unexpected error occurred. Please try again.',
      });
    }
  }, [setError]);

  const verifyQRCode = useCallback(async (data: string) => {
    try {
      startVerification();
      setVerifying();

      const result = await verifyCertificateByQR(data);

      setResult(result);
      addToHistory(result);

      router.push(`/verify/${result.id}` as any);
    } catch (error) {
      handleError(error);
    }
  }, [startVerification, setVerifying, setResult, addToHistory, handleError]);

  return {
    verifyQRCode,
    isLoading: current.status === 'scanning' || current.status === 'verifying',
    error: current.error,
    reset,
  };
}
