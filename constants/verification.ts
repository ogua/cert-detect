/**
 * Verification status constants and types
 */

export const VerificationStatus = {
  VALID: 'valid',
  INVALID: 'invalid',
  SUSPICIOUS: 'suspicious',
} as const;

export type VerificationStatusType = typeof VerificationStatus[keyof typeof VerificationStatus];

export const VerificationStatusLabels: Record<VerificationStatusType, string> = {
  valid: 'Valid',
  invalid: 'Invalid',
  suspicious: 'Suspicious',
};

export const VerificationStatusIcons: Record<VerificationStatusType, string> = {
  valid: 'checkmark.circle.fill',
  invalid: 'xmark.circle.fill',
  suspicious: 'exclamationmark.triangle.fill',
};

export const InputType = {
  QR: 'qr',
  IMAGE: 'image',
  PDF: 'pdf',
} as const;

export type InputTypeValue = typeof InputType[keyof typeof InputType];
