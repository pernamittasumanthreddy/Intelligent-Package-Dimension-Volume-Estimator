import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import {
  AdminAnalytics,
  AuditLogEntry,
  AuthTokens,
  CustomerAnalytics,
  Measurement,
  ModelEvaluation,
  ModelVersion,
  NotificationItem,
  PaginatedResponse,
  ShippingThreshold,
  User,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export const TOKEN_KEYS = {
  access: 'packvision_access_token',
  refresh: 'packvision_refresh_token',
};

export const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 60000,
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem(TOKEN_KEYS.access);
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let pendingQueue: Array<(token: string | null) => void> = [];

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    if (!original || error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    const refresh = localStorage.getItem(TOKEN_KEYS.refresh);
    if (!refresh || original.url?.includes('/auth/login') || original.url?.includes('/auth/token/refresh')) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push((newToken) => {
          if (!newToken) {
            reject(error);
            return;
          }
          original.headers.Authorization = `Bearer ${newToken}`;
          resolve(apiClient(original));
        });
      });
    }

    original._retry = true;
    isRefreshing = true;

    try {
      const { data } = await axios.post<{ access: string; refresh?: string }>(
        `${API_BASE}/auth/token/refresh/`,
        { refresh }
      );
      localStorage.setItem(TOKEN_KEYS.access, data.access);
      if (data.refresh) {
        localStorage.setItem(TOKEN_KEYS.refresh, data.refresh);
      }
      pendingQueue.forEach((cb) => cb(data.access));
      pendingQueue = [];
      original.headers.Authorization = `Bearer ${data.access}`;
      return apiClient(original);
    } catch (refreshError) {
      localStorage.removeItem(TOKEN_KEYS.access);
      localStorage.removeItem(TOKEN_KEYS.refresh);
      pendingQueue.forEach((cb) => cb(null));
      pendingQueue = [];
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export function extractErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as Record<string, unknown> | undefined;
    if (!data) return err.message || fallback;
    if (typeof data.detail === 'string') return data.detail;
    if (Array.isArray(data.non_field_errors) && data.non_field_errors.length > 0) {
      return String(data.non_field_errors[0]);
    }
    const firstKey = Object.keys(data)[0];
    if (firstKey) {
      const val = data[firstKey];
      if (Array.isArray(val) && val.length > 0) return `${firstKey.replace(/_/g, ' ')}: ${val[0]}`;
      if (typeof val === 'string') return val;
    }
  }
  return fallback;
}

export const authApi = {
  register: (payload: {
    full_name: string;
    email: string;
    phone: string;
    account_type: string;
    company_name?: string;
    password: string;
    confirm_password: string;
  }) => apiClient.post<{ user: User; tokens: AuthTokens }>('/auth/register/', payload).then((r) => r.data),

  login: (payload: { email: string; password: string; remember_me?: boolean }) =>
    apiClient.post<{ user: User; tokens: AuthTokens }>('/auth/login/', payload).then((r) => r.data),

  logout: (refresh: string | null) => apiClient.post('/auth/logout/', { refresh }),
  me: () => apiClient.get<User>('/auth/me/').then((r) => r.data),
  updateMe: (payload: Partial<Pick<User, 'full_name' | 'phone' | 'company_name' | 'preferred_unit' | 'account_type'>>) =>
    apiClient.patch<User>('/auth/me/', payload).then((r) => r.data),
  changePassword: (payload: { current_password: string; new_password: string; confirm_password: string }) =>
    apiClient.post('/auth/change-password/', payload).then((r) => r.data),
  forgotPassword: (email: string) =>
    apiClient.post<{ detail: string }>('/auth/forgot-password/', { email }).then((r) => r.data),
};

export const measurementApi = {
  analyze: (formData: FormData, onUploadProgress?: (pct: number) => void) =>
    apiClient
      .post<Measurement>('/measurements/analyze/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total && onUploadProgress) {
            onUploadProgress(Math.round((evt.loaded / evt.total) * 100));
          }
        },
      })
      .then((r) => r.data),

  list: (params?: Record<string, string | number | boolean>) =>
    apiClient.get<PaginatedResponse<Measurement>>('/measurements/', { params }).then((r) => r.data),

  get: (id: number) => apiClient.get<Measurement>(`/measurements/${id}/`).then((r) => r.data),

  recalculate: (id: number, payload: Record<string, unknown>) =>
    apiClient.post<Measurement>(`/measurements/${id}/recalculate/`, payload).then((r) => r.data),

  toggleSave: (id: number, is_saved: boolean) =>
    apiClient.post<Measurement>(`/measurements/${id}/save/`, { is_saved }).then((r) => r.data),

  delete: (id: number) => apiClient.delete(`/measurements/${id}/`),

  thresholds: () => apiClient.get<ShippingThreshold[]>('/measurements/thresholds/').then((r) => r.data),

  estimateCost: (payload: { length_cm: number; width_cm: number; height_cm: number; actual_weight_kg?: number }) =>
    apiClient
      .post<{
        shipping_category: string;
        dimensional_size: string;
        volume_litres: number;
        volumetric_divisor: number;
        dim_weight_kg: number;
        billable_weight_kg: number;
        indicative_cost: number;
        disclaimer: string;
      }>('/measurements/estimate-cost/', payload)
      .then((r) => r.data),

  downloadPdf: async (id: number, packageCode: string) => {
    const res = await apiClient.get(`/reports/measurements/${id}/pdf/`, { responseType: 'blob' });
    const blob = new Blob([res.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `PackVision-${packageCode}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  exportCsv: async (adminScope = false, category = '') => {
    const endpoint = adminScope ? '/measurements/admin/export/csv/' : '/measurements/export/csv/';
    const res = await apiClient.get(endpoint, {
      params: category ? { shipping_category: category } : undefined,
      responseType: 'blob',
    });
    const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = adminScope ? 'all-packvision-measurements.csv' : 'my-packvision-measurements.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};

export const analyticsApi = {
  customer: () => apiClient.get<CustomerAnalytics>('/analytics/customer/').then((r) => r.data),
  admin: () => apiClient.get<AdminAnalytics>('/analytics/admin/').then((r) => r.data),
};

export const adminApi = {
  users: (params?: Record<string, string | number>) =>
    apiClient.get<PaginatedResponse<User>>('/auth/admin/users/', { params }).then((r) => r.data),
  toggleUserStatus: (id: number) =>
    apiClient.post<User>(`/auth/admin/users/${id}/toggle-status/`).then((r) => r.data),
  deleteUser: (id: number) => apiClient.delete(`/auth/admin/users/${id}/`),
  measurements: (params?: Record<string, string | number>) =>
    apiClient.get<PaginatedResponse<Measurement>>('/measurements/admin/all/', { params }).then((r) => r.data),
  models: () => apiClient.get<PaginatedResponse<ModelVersion>>('/models/').then((r) => r.data),
  modelBenchmark: () =>
    apiClient
      .get<{
        engine: string;
        classes: string[];
        metrics: {
          accuracy?: number;
          precision_macro?: number;
          recall_macro?: number;
          macro_f1?: number;
          avg_inference_ms?: number;
          train_samples?: number;
          test_samples?: number;
          confusion_matrix?: number[][];
          labels?: string[];
        };
      }>('/models/benchmark/')
      .then((r) => r.data),
  modelEvaluations: () => apiClient.get<ModelEvaluation[]>('/models/evaluations/').then((r) => r.data),
  uploadModel: (formData: FormData) =>
    apiClient
      .post<ModelVersion>('/models/', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  toggleModel: (id: number, action: 'activate' | 'deactivate') =>
    apiClient.post<ModelVersion>(`/models/${id}/toggle/`, { action }).then((r) => r.data),
  deleteModel: (id: number) => apiClient.delete(`/models/${id}/`),
  shippingRules: () => apiClient.get<ShippingThreshold[]>('/measurements/admin/rules/').then((r) => r.data),
  updateShippingRule: (id: number, payload: Partial<ShippingThreshold>) =>
    apiClient.patch<ShippingThreshold>(`/measurements/admin/rules/${id}/`, payload).then((r) => r.data),
  auditLogs: (params?: Record<string, string>) =>
    apiClient.get<{ results: AuditLogEntry[]; count: number }>('/analytics/admin/audit-logs/', { params }).then((r) => r.data),
  systemSettings: () =>
    apiClient.get<{ results: { key: string; value: string; description: string; updated_at: string }[] }>('/admin/settings/').then((r) => r.data),
  updateSystemSetting: (key: string, value: string) =>
    apiClient.patch('/admin/settings/', { key, value }).then((r) => r.data),
  storageDiagnostics: () =>
    apiClient
      .get<{
        media_storage: { files: number; bytes: number; mb: number };
        sample_media_storage: { files: number; bytes: number; mb: number };
        database_engine: string;
        debug_mode: boolean;
        max_upload_mb: number;
      }>('/admin/settings/storage/')
      .then((r) => r.data),
};

export const notificationApi = {
  list: () => apiClient.get<{ results: NotificationItem[]; unread_count: number }>('/notifications/').then((r) => r.data),
  markRead: (id: number) => apiClient.post(`/notifications/${id}/read/`),
  markAllRead: () => apiClient.post('/notifications/read-all/'),
  broadcast: (payload: { title: string; message: string; level: string }) =>
    apiClient.post<{ sent_count: number }>('/notifications/admin/broadcast/', payload).then((r) => r.data),
};
