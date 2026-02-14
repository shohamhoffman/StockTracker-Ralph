import axios from 'axios';
import type { AxiosInstance, AxiosError } from 'axios';
import type { ApiError } from '../types';

const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';
const API_KEY = import.meta.env.VITE_FINNHUB_API_KEY || '';

// Create axios instance with default configuration
export const finnhubApi: AxiosInstance = axios.create({
  baseURL: FINNHUB_BASE_URL,
  timeout: 10000,
  params: {
    token: API_KEY,
  },
});

// Request throttling to stay within 60 calls/minute
// Allow bursts but track to avoid exceeding the limit
const MAX_REQUESTS_PER_MINUTE = 55; // Leave some headroom
const WINDOW_MS = 60 * 1000;
const requestTimestamps: number[] = [];
const requestQueue: Array<() => void> = [];
let isProcessingQueue = false;

function cleanOldTimestamps() {
  const cutoff = Date.now() - WINDOW_MS;
  while (requestTimestamps.length > 0 && requestTimestamps[0] < cutoff) {
    requestTimestamps.shift();
  }
}

async function processQueue() {
  if (isProcessingQueue || requestQueue.length === 0) return;
  
  isProcessingQueue = true;
  
  while (requestQueue.length > 0) {
    cleanOldTimestamps();
    
    if (requestTimestamps.length >= MAX_REQUESTS_PER_MINUTE) {
      // Wait until oldest request falls out of the window
      const waitTime = requestTimestamps[0] + WINDOW_MS - Date.now() + 100;
      if (waitTime > 0) {
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
      cleanOldTimestamps();
    }
    
    requestTimestamps.push(Date.now());
    const nextRequest = requestQueue.shift();
    if (nextRequest) nextRequest();
  }
  
  isProcessingQueue = false;
}

export function throttledRequest<T>(requestFn: () => Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    requestQueue.push(async () => {
      try {
        const result = await requestFn();
        resolve(result);
      } catch (error) {
        reject(error);
      }
    });
    processQueue();
  });
}

// Error handling with retry logic for 429 rate limit errors
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000;

export async function withRetry<T>(
  requestFn: () => Promise<T>,
  retries = MAX_RETRIES
): Promise<T> {
  try {
    return await requestFn();
  } catch (error) {
    const axiosError = error as AxiosError;
    
    if (axiosError.response?.status === 429 && retries > 0) {
      // Rate limited - wait and retry
      const retryAfter = parseInt(axiosError.response.headers['retry-after'] || '2', 10);
      await new Promise(resolve => setTimeout(resolve, retryAfter * 1000 || RETRY_DELAY_MS));
      return withRetry(requestFn, retries - 1);
    }
    
    throw parseApiError(error);
  }
}

// Parse API errors into consistent format
export function parseApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;
    
    if (axiosError.response?.status === 429) {
      const retryAfter = parseInt(axiosError.response.headers['retry-after'] || '60', 10);
      return {
        message: 'Rate limit exceeded. Please try again later.',
        code: 'RATE_LIMIT',
        retryAfter,
      };
    }
    
    if (axiosError.response?.status === 401) {
      return {
        message: 'Invalid API key. Please check your Finnhub API key.',
        code: 'UNAUTHORIZED',
      };
    }
    
    if (axiosError.response?.status === 403) {
      return {
        message: 'Access denied. This endpoint may require a premium subscription.',
        code: 'FORBIDDEN',
      };
    }
    
    if (!axiosError.response) {
      return {
        message: 'Network error. Please check your internet connection.',
        code: 'NETWORK_ERROR',
      };
    }
    
    return {
      message: axiosError.message || 'An unexpected error occurred.',
      code: 'API_ERROR',
    };
  }
  
  return {
    message: 'An unexpected error occurred.',
    code: 'UNKNOWN_ERROR',
  };
}
