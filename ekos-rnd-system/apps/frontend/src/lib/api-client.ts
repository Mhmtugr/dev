import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/store/authStore';

export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data?: T;
  errors?: Record<string, any>;
}

class ApiClient {
  private client: AxiosInstance;
  private baseURL: string;

  constructor() {
    this.baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true,
    });

    this.setupInterceptors();
  }

  private async refreshAccessToken() {
    try {
      const response = await this.client.post<ApiResponse<{ accessToken: string; expiresIn: number }>>(
        '/auth/refresh',
      );

      const newToken = response.data.data?.accessToken;
      if (newToken) {
        useAuthStore.getState().setToken(newToken);
      }

      return newToken;
    } catch (error) {
      useAuthStore.getState().logout();
      return null;
    }
  }

  private getCsrfTokenFromCookie(): string | null {
    if (typeof document === 'undefined') {
      return null;
    }

    const match = document.cookie.match(/(?:^|; )csrfToken=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : null;
  }

  private setupInterceptors() {
    this.client.interceptors.request.use(async (config: AxiosRequestConfig) => {
      const authState = useAuthStore.getState();
      let token = authState.token;

      if (!token && authState.user && config.url !== '/auth/refresh') {
        token = await this.refreshAccessToken();
      }

      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      const method = config.method?.toLowerCase();
      if (method && ['post', 'put', 'patch', 'delete'].includes(method)) {
        const csrfToken = this.getCsrfTokenFromCookie();
        if (csrfToken && config.headers) {
          config.headers['x-csrf-token'] = csrfToken;
        }
      }

      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<any>) => {
        if (error.response?.status === 401) {
          useAuthStore.getState().logout();
          window.location.href = '/auth/login';
        }
        return Promise.reject(error);
      },
    );
  }

  async get<T>(url: string, config = {}) {
    return this.client.get<ApiResponse<T>>(url, config);
  }

  async post<T>(url: string, data?: any, config = {}) {
    return this.client.post<ApiResponse<T>>(url, data, config);
  }

  async patch<T>(url: string, data?: any, config = {}) {
    return this.client.patch<ApiResponse<T>>(url, data, config);
  }

  async delete<T>(url: string, config = {}) {
    return this.client.delete<ApiResponse<T>>(url, config);
  }
}

export const apiClient = new ApiClient();
