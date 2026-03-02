/**
 * API Client with timeout, retry, and rate limiting
 */

import { API_CONFIG, RATE_LIMIT } from '@/constants/api';
import type { VerificationError } from '@/types/certificate';

// Rate limiting tracker
const requestTimestamps: number[] = [];

function checkRateLimit(): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT.windowMs;

  // Remove old timestamps
  while (requestTimestamps.length > 0 && requestTimestamps[0] < windowStart) {
    requestTimestamps.shift();
  }

  return requestTimestamps.length < RATE_LIMIT.maxRequests;
}

function recordRequest(): void {
  requestTimestamps.push(Date.now());
}

export class ApiError extends Error {
  constructor(
    public code: VerificationError['code'],
    message: string,
    public status?: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface FetchOptions extends RequestInit {
  timeout?: number;
  retries?: number;
}

async function fetchWithTimeout(
  url: string,
  options: FetchOptions = {}
): Promise<Response> {
  const { timeout = API_CONFIG.timeout, ...fetchOptions } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function fetchWithRetry(
  url: string,
  options: FetchOptions = {}
): Promise<Response> {
  const { retries = API_CONFIG.retries, ...fetchOptions } = options;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetchWithTimeout(url, fetchOptions);

      // Don't retry on client errors (4xx) except rate limit
      if (response.status >= 400 && response.status < 500 && response.status !== 429) {
        return response;
      }

      // Retry on server errors (5xx) and rate limit
      if (response.ok) {
        return response;
      }

      if (response.status === 429) {
        throw new ApiError('RATE_LIMIT', 'Too many requests. Please wait a moment.', 429);
      }

      // Wait before retry with exponential backoff
      if (attempt < retries) {
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }

      lastError = new ApiError('SERVER', `Server error: ${response.status}`, response.status);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      if (error instanceof Error && error.name === 'AbortError') {
        lastError = new ApiError('TIMEOUT', 'Request timed out. Please try again.');
      } else {
        lastError = new ApiError('NETWORK', 'Network error. Please check your connection.');
      }

      // Wait before retry
      if (attempt < retries) {
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }
  }

  throw lastError || new ApiError('NETWORK', 'Request failed after retries');
}

export async function apiRequest<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  // Check rate limit
  if (!checkRateLimit()) {
    throw new ApiError('RATE_LIMIT', 'Too many requests. Please wait a moment.');
  }

  const url = `${API_CONFIG.baseUrl}${endpoint}`;

  recordRequest();

  const response = await fetchWithRetry(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    if (response.status === 422) {
      throw new ApiError('VALIDATION', 'Invalid file format or data.');
    }
    throw new ApiError('SERVER', `Request failed with status ${response.status}`, response.status);
  }

  return response.json();
}

export async function apiRequestBlob(
  endpoint: string,
  options: FetchOptions = {}
): Promise<Blob> {
  if (!checkRateLimit()) {
    throw new ApiError('RATE_LIMIT', 'Too many requests. Please wait a moment.');
  }

  const url = `${API_CONFIG.baseUrl}${endpoint}`;

  recordRequest();

  const response = await fetchWithRetry(url, options);

  if (!response.ok) {
    throw new ApiError('SERVER', `Download failed with status ${response.status}`, response.status);
  }

  return response.blob();
}
