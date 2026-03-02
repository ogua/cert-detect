/**
 * Custom hook for accessing verification history
 */

import { useVerificationStore } from '@/stores/verification-store';
import type { VerifyResponse } from '@/types/certificate';

interface UseHistoryReturn {
  history: VerifyResponse[];
  recentHistory: VerifyResponse[];
  getItem: (id: string) => VerifyResponse | undefined;
  removeItem: (id: string) => void;
  clearAll: () => void;
  isEmpty: boolean;
}

export function useHistory(): UseHistoryReturn {
  const { history, getHistoryItem, removeFromHistory, clearHistory } =
    useVerificationStore();

  return {
    history,
    recentHistory: history.slice(0, 3),
    getItem: getHistoryItem,
    removeItem: removeFromHistory,
    clearAll: clearHistory,
    isEmpty: history.length === 0,
  };
}
