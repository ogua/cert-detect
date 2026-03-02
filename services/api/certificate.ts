/**
 * Certificate Verification API Service
 */

import { API_CONFIG } from '@/constants/api';
import { ApiError } from './client';
import type { ApiVerifyResponse, VerifyResponse } from './types';

/**
 * Generate a unique ID for local storage
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Normalize API response to app's internal format
 */
function normalizeResponse(apiResponse: ApiVerifyResponse): VerifyResponse {
  console.log('[API] normalizeResponse input status:', apiResponse.status);
  console.log('[API] normalizeResponse input confidence:', apiResponse.confidence);

  // Ensure status is a valid string
  const status = String(apiResponse.status).toLowerCase() as 'valid' | 'invalid';

  const normalized: VerifyResponse = {
    id: generateId(),
    status: status,
    confidence: Math.round(apiResponse.confidence * 100), // Convert 0-1 to 0-100
    timestamp: new Date().toISOString(),
    reason: apiResponse.reason,
    certificate: apiResponse.certificate,
  };

  console.log('[API] Normalized response:', JSON.stringify(normalized, null, 2));
  console.log('[API] Normalized status is:', normalized.status);
  console.log('[API] Is status valid?:', normalized.status === 'valid');

  return normalized;
}

/**
 * Verify a certificate via QR code data
 * Sends the QR code value to the backend for verification
 */
export async function verifyCertificateByQR(qrData: string): Promise<VerifyResponse> {
  const url = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.verify}`;

  console.log('========================================');
  console.log('[API] VERIFICATION REQUEST');
  console.log('========================================');
  console.log('[API] Endpoint URL:', url);
  console.log('[API] QR Code Value:', qrData);
  console.log('[API] Timeout:', API_CONFIG.timeout, 'ms');

  // Prepare request body - send code and source as JSON
  const requestBody = {
    code: qrData,
    source: 'scan',
  };

  console.log('[API] Request body:', JSON.stringify(requestBody, null, 2));

  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    console.log('[API] Request timeout triggered after', API_CONFIG.timeout, 'ms');
    controller.abort();
  }, API_CONFIG.timeout);

  try {
    console.log('[API] Sending POST request...');
    const startTime = Date.now();

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    const duration = Date.now() - startTime;
    clearTimeout(timeoutId);

    console.log('[API] Response received in', duration, 'ms');
    console.log('[API] Response status:', response.status, response.statusText);

    const responseText = await response.text();
    console.log('[API] Raw response body:', responseText);

    if (!response.ok) {
      console.log('[API] Non-OK response received');

      if (response.status === 422) {
        throw new ApiError('VALIDATION', 'Invalid QR code data.');
      }
      if (response.status === 429) {
        throw new ApiError('RATE_LIMIT', 'Too many requests. Please wait a moment.', 429);
      }
      throw new ApiError('SERVER', `Server error: ${response.status}`, response.status);
    }

    // Parse response
    let apiResponse: ApiVerifyResponse;
    try {
      const parsedJson = JSON.parse(responseText);
      console.log('[API] Parsed JSON response:', JSON.stringify(parsedJson, null, 2));

      // Laravel JsonResource may wrap response in 'data' key
      // Check if response has a 'data' wrapper and unwrap it
      if (parsedJson.data && typeof parsedJson.data === 'object' && !parsedJson.status) {
        console.log('[API] Response wrapped in data key, unwrapping...');
        apiResponse = parsedJson.data;
      } else {
        apiResponse = parsedJson;
      }

      // Debug: Log all keys in the response
      console.log('[API] Response keys:', Object.keys(apiResponse));

      console.log('[API] Final API response:', JSON.stringify(apiResponse, null, 2));
      console.log('[API] Status value:', apiResponse.status);
      console.log('[API] Status type:', typeof apiResponse.status);
    } catch (parseError) {
      console.log('[API] JSON parse error:', parseError);
      console.log('[API] Raw body that failed to parse:', responseText);
      throw new ApiError('SERVER', 'Invalid JSON response from server');
    }

    return normalizeResponse(apiResponse);

  } catch (error) {
    clearTimeout(timeoutId);

    console.log('========================================');
    console.log('[API] ERROR OCCURRED');
    console.log('========================================');
    console.log('[API] Error type:', error?.constructor?.name);
    console.log('[API] Error message:', error instanceof Error ? error.message : String(error));

    if (error instanceof ApiError) {
      console.log('[API] ApiError code:', error.code);
      console.log('[API] ApiError status:', error.status);
      throw error;
    }

    if (error instanceof Error && error.name === 'AbortError') {
      console.log('[API] Request was aborted (timeout)');
      throw new ApiError('TIMEOUT', 'Request timed out. Please try again.');
    }

    if (error instanceof TypeError) {
      console.log('[API] TypeError - likely network issue');
    }

    throw new ApiError('NETWORK', 'Network error. Please check your connection.');
  }
}

/**
 * Download a verification report as PDF
 * @param certificateId - The certificate ID from the backend
 */
export async function downloadReport(certificateId: string): Promise<Blob> {
  const endpoint = API_CONFIG.endpoints.report(certificateId);
  const url = `${API_CONFIG.baseUrl}${endpoint}`;

  console.log('[API] Downloading report from:', url);
  console.log('[API] Certificate ID:', certificateId);

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Accept': 'application/pdf',
    },
  });

  console.log('[API] Report download status:', response.status);

  if (!response.ok) {
    if (response.status === 404) {
      throw new ApiError('SERVER', 'Certificate not found', 404);
    }
    throw new ApiError('SERVER', 'Failed to download report', response.status);
  }

  return response.blob();
}
