/**
 * Certificate verification types
 */

import type { VerificationStatusType } from '@/constants/verification';

// API Response from backend
export interface ApiVerifyResponse {
  status: 'valid' | 'invalid';
  confidence: number; // 0-1 from API
  reason?: string;
  certificate?: CertificateData;
}

export interface CertificateData {
  id: string;
  holder: string;
  institution: string;
  program: string;
  issued_at: string;
  year_admitted: number;
  year_completed: number;
  hash: string;
  revoked: boolean;
  certificate_number: string;
}

// App's internal verification response (normalized from API)
export interface VerifyResponse {
  id: string;
  status: VerificationStatusType;
  confidence: number; // 0-100 (normalized)
  timestamp: string;
  reason?: string;
  certificate?: CertificateData;
}

// App state types
export type VerificationState =
  | 'idle'
  | 'scanning'
  | 'verifying'
  | 'complete'
  | 'error';

export interface VerificationError {
  code: 'NETWORK' | 'TIMEOUT' | 'RATE_LIMIT' | 'SERVER' | 'VALIDATION' | 'CAMERA';
  message: string;
  status?: number;
}
