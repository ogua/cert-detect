/**
 * Zustand store for verification state management
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  VerifyResponse,
  VerificationState,
  VerificationError,
} from '@/types/certificate';

interface CurrentVerification {
  status: VerificationState;
  result: VerifyResponse | null;
  error: VerificationError | null;
}

interface VerificationStore {
  // Current verification state
  current: CurrentVerification;

  // History of past verifications (persisted locally)
  history: VerifyResponse[];

  // Actions
  startVerification: () => void;
  setVerifying: () => void;
  setResult: (result: VerifyResponse) => void;
  setError: (error: VerificationError) => void;
  reset: () => void;
  addToHistory: (result: VerifyResponse) => void;
  removeFromHistory: (id: string) => void;
  clearHistory: () => void;
  getHistoryItem: (id: string) => VerifyResponse | undefined;
}

const initialCurrentState: CurrentVerification = {
  status: 'idle',
  result: null,
  error: null,
};

export const useVerificationStore = create<VerificationStore>()(
  persist(
    (set, get) => ({
      current: initialCurrentState,
      history: [],

      startVerification: () =>
        set({
          current: {
            ...initialCurrentState,
            status: 'scanning',
          },
        }),

      setVerifying: () =>
        set(state => ({
          current: {
            ...state.current,
            status: 'verifying',
          },
        })),

      setResult: (result: VerifyResponse) =>
        set({
          current: {
            status: 'complete',
            result,
            error: null,
          },
        }),

      setError: (error: VerificationError) =>
        set(state => ({
          current: {
            ...state.current,
            status: 'error',
            error,
          },
        })),

      reset: () =>
        set({
          current: initialCurrentState,
        }),

      addToHistory: (result: VerifyResponse) =>
        set(state => ({
          history: [result, ...state.history].slice(0, 50), // Keep last 50
        })),

      removeFromHistory: (id: string) =>
        set(state => ({
          history: state.history.filter(item => item.id !== id),
        })),

      clearHistory: () => set({ history: [] }),

      getHistoryItem: (id: string) => {
        return get().history.find(item => item.id === id);
      },
    }),
    {
      name: 'verification-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({ history: state.history }), // Only persist history
    }
  )
);
