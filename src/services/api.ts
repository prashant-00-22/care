import axios, { AxiosError } from 'axios';

export const API_BASE_URL = 'http://localhost:5000/api';

export type ApiErrorPayload = {
  error?: string;
  message?: string;
  details?: unknown;
};

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export const setAuthToken = (_token: string | null) => {
  // Cookie-based auth: do not set Authorization header.
};

export const getApiErrorMessage = (e: unknown): string => {
  const err = e as AxiosError<ApiErrorPayload>;
  return (
    err.response?.data?.error ||
    err.response?.data?.message ||
    err.message ||
    'Request failed'
  );
};

