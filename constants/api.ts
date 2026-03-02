/**
 * API Configuration
 * Set EXPO_PUBLIC_API_URL in your .env file to configure the backend URL
 */

export const API_CONFIG = {
  baseUrl: process.env.EXPO_PUBLIC_API_URL || "http://10.200.7.100",
  timeout: 15000, // 15 second timeout (increased for slow connections)
  retries: 2,
  endpoints: {
    verify: "/api/verify",
    report: (certificateId: string) =>
      `/api/certificate/${certificateId}/report`,
  },
} as const;

// Log configuration on load
console.log("[CONFIG] API Configuration loaded:");
console.log("[CONFIG] Base URL:", API_CONFIG.baseUrl);
console.log(
  "[CONFIG] Verify endpoint:",
  API_CONFIG.baseUrl + API_CONFIG.endpoints.verify,
);
console.log("[CONFIG] Timeout:", API_CONFIG.timeout, "ms");

// Client-side rate limiting (API has 30 requests per minute)
export const RATE_LIMIT = {
  maxRequests: 30,
  windowMs: 60000, // 1 minute
} as const;
