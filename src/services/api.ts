import axios from 'axios';
import type { Product, Category, CreateProductDto, LoginDto, AuthResponse, PaginationParams } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.escuelajs.co/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function extractErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: unknown; statusCode?: number }
      | undefined;
    const status = error.response?.status;

    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      return 'The request timed out. The server may be slow or offline. Please try again.';
    }

    if (!error.response) {
      return `Network error: unable to reach the API (${API_BASE_URL}). Check your internet connection and try again.`;
    }

    const msg = data?.message;
    let detail: string;
    if (Array.isArray(msg)) {
      detail = msg.join(', ');
    } else if (typeof msg === 'string' && msg.trim()) {
      detail = msg;
    } else {
      detail = JSON.stringify(data);
    }

    return `Request failed (HTTP ${status}). ${detail}`;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'An unexpected error occurred. Please try again.';
}

export interface AuthProfile {
  id: number;
  email: string;
  name: string;
  role: string;
  avatar: string;
}

export const authApi = {
  login: async (credentials: LoginDto): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', {
      email: credentials.username,
      password: credentials.password,
    });
    return response.data;
  },

  profile: async (): Promise<AuthProfile> => {
    const response = await api.get<AuthProfile>('/auth/profile');
    return response.data;
  },
};

export const productsApi = {
  getAll: async (params?: PaginationParams): Promise<Product[]> => {
    const response = await api.get<Product[]>('/products', { params });
    return response.data;
  },

  getById: async (id: number): Promise<Product> => {
    const response = await api.get<Product>(`/products/${id}`);
    return response.data;
  },

  create: async (data: CreateProductDto): Promise<Product> => {
    const response = await api.post<Product>('/products', data);
    return response.data;
  },

  update: async (id: number, data: Partial<CreateProductDto>): Promise<Product> => {
    const response = await api.put<Product>(`/products/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<boolean> => {
    await api.delete(`/products/${id}`);
    return true;
  },
};

export const categoriesApi = {
  getAll: async (): Promise<Category[]> => {
    const response = await api.get<Category[]>('/categories');
    return response.data;
  },
};

export default api;