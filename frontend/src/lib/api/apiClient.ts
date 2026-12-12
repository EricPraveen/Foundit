import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { ApiError } from './apiError';
import { tokenStorage } from './tokenStorage';
import type { BackendErrorResponse } from '@/types/api';

const DEFAULT_BASE_URL = 'http://localhost:8080/api/v1';

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') || DEFAULT_BASE_URL;

/**
 * Resolves the backend origin (e.g. https://campusfind-backend.onrender.com) for health warm-up pings.
 */
function getBackendOrigin(): string | null {
  try {
    return new URL(API_BASE_URL).origin;
  } catch {
    return null;
  }
}

let warmUpTriggered = false;

/**
 * Silently pings /actuator/health in production to wake up a sleeping Render Free Tier instance
 * while the user views the landing or login page.
 */
export function warmUpBackend(): void {
  if (warmUpTriggered || !import.meta.env.PROD || typeof window === 'undefined') {
    return;
  }
  const origin = getBackendOrigin();
  if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
    return;
  }
  warmUpTriggered = true;
  fetch(`${origin}/actuator/health`, { method: 'GET', mode: 'cors', cache: 'no-store' }).catch(() => {
    // Ignore warm-up errors; real API requests handle errors explicitly.
  });
}

type RetryableRequestConfig = InternalAxiosRequestConfig & { _coldStartRetried?: boolean };

const COLD_START_RETRY_STATUSES = new Set([502, 503, 504]);
const COLD_START_RETRY_DELAY_MS = 2500;

type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

export function registerUnauthorizedHandler(handler: UnauthorizedHandler): () => void {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null;
    }
  };
}

/**
 * Creates and configures the core Axios client.
 */
function createApiClient(): AxiosInstance {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    // 65s timeout accommodates Render Free Tier cold starts (typically 35-60s after 15m idle)
    timeout: 65000,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });

  // Request Interceptor: Attach JWT Bearer token if present
  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = tokenStorage.getAccessToken();
      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // If data is FormData, let the browser / axios automatically set multipart/form-data with boundary
      if (config.data instanceof FormData) {
        delete config.headers['Content-Type'];
      }

      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response Interceptor: Normalize responses and map errors to ApiError
  instance.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError<BackendErrorResponse>) => {
      const requestConfig = error.config as RetryableRequestConfig | undefined;
      const isIdempotentGet = requestConfig?.method?.toLowerCase() === 'get';
      const status = error.response?.status;
      const isTransientColdStartError =
        !error.response
          ? error.code !== 'ERR_CANCELED'
          : COLD_START_RETRY_STATUSES.has(status ?? 0);

      // Retry once on transient cold-start gateway/network errors for safe GET requests
      if (isIdempotentGet && isTransientColdStartError && requestConfig && !requestConfig._coldStartRetried) {
        requestConfig._coldStartRetried = true;
        await new Promise((resolve) => setTimeout(resolve, COLD_START_RETRY_DELAY_MS));
        return instance.request(requestConfig);
      }

      if (error.response) {
        const responseStatus = error.response.status;
        const data = error.response.data as BackendErrorResponse | undefined;

        if (responseStatus === 401 && unauthorizedHandler) {
          unauthorizedHandler();
        }

        const fallbackMessage = `Request failed with status ${responseStatus}`;
        const errorMessage = data?.message || error.message || fallbackMessage;

        const apiError = data
          ? ApiError.fromBackendResponse(data, responseStatus)
          : new ApiError({
              timestamp: new Date().toISOString(),
              status: responseStatus,
              error: error.message || 'HTTP Error',
              message: errorMessage,
              path: error.config?.url || '',
            });
        return Promise.reject(apiError);
      }

      if (error.request) {
        return Promise.reject(ApiError.networkError(error.message));
      }

      return Promise.reject(ApiError.unknown(error.message));
    }
  );

  return instance;
}

export const axiosInstance = createApiClient();

/**
 * Clean, typed API client wrapper for application services.
 */
export const apiClient = {
  get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return axiosInstance.get<T>(url, config).then((res) => res.data);
  },

  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return axiosInstance.post<T>(url, data, config).then((res) => res.data);
  },

  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return axiosInstance.put<T>(url, data, config).then((res) => res.data);
  },

  patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return axiosInstance.patch<T>(url, data, config).then((res) => res.data);
  },

  delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return axiosInstance.delete<T>(url, config).then((res) => res.data);
  },

  /**
   * Helper for multipart/form-data uploads (e.g. found item photos, claim evidence)
   */
  upload<T>(url: string, formData: FormData, config?: AxiosRequestConfig): Promise<T> {
    return axiosInstance
      .post<T>(url, formData, {
        ...config,
        headers: {
          ...config?.headers,
          'Content-Type': 'multipart/form-data',
        },
      })
      .then((res) => res.data);
  },
};
