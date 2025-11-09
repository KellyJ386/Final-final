import axios from 'axios';
import { supabase } from './supabase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Create axios instance
export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - sign out
      await supabase.auth.signOut();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API endpoints
export const apiEndpoints = {
  // Ice Depth Measurements
  iceMeasurements: {
    create: (data: any) => api.post('/api/ice-measurements', data),
    getAll: (organizationId: string, params?: any) =>
      api.get(`/api/ice-measurements`, { params: { organizationId, ...params } }),
    getById: (id: string) => api.get(`/api/ice-measurements/${id}`),
    delete: (id: string) => api.delete(`/api/ice-measurements/${id}`),
    getLatest: (organizationId: string) =>
      api.get(`/api/ice-measurements/latest`, { params: { organizationId } }),
  },

  // Incidents
  incidents: {
    create: (data: any) => api.post('/api/incidents', data),
    getAll: (organizationId: string, params?: any) =>
      api.get('/api/incidents', { params: { organizationId, ...params } }),
    getById: (id: string) => api.get(`/api/incidents/${id}`),
    update: (id: string, data: any) => api.put(`/api/incidents/${id}`, data),
    updateStatus: (id: string, status: string) =>
      api.patch(`/api/incidents/${id}/status`, { status }),
    uploadPhoto: (id: string, file: File) => {
      const formData = new FormData();
      formData.append('photo', file);
      return api.post(`/api/incidents/${id}/photos`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
  },

  // Checklists
  checklists: {
    // Templates
    getTemplates: (organizationId: string) =>
      api.get('/api/checklists/templates', { params: { organizationId } }),
    createTemplate: (data: any) => api.post('/api/checklists/templates', data),
    updateTemplate: (id: string, data: any) =>
      api.put(`/api/checklists/templates/${id}`, data),
    deleteTemplate: (id: string) =>
      api.delete(`/api/checklists/templates/${id}`),

    // Executions
    getExecutions: (organizationId: string, params?: any) =>
      api.get('/api/checklists/executions', { params: { organizationId, ...params } }),
    createExecution: (data: any) => api.post('/api/checklists/executions', data),
    getExecutionById: (id: string) => api.get(`/api/checklists/executions/${id}`),
    updateExecution: (id: string, data: any) =>
      api.put(`/api/checklists/executions/${id}`, data),
    completeExecution: (id: string, data: any) =>
      api.post(`/api/checklists/executions/${id}/complete`, data),
  },

  // Users
  users: {
    getProfile: () => api.get('/api/users/profile'),
    updateProfile: (data: any) => api.put('/api/users/profile', data),
  },
};
