// API client for mobile staff app
import { getAuthHeader, refreshAccessToken, clearSession } from '../auth/token';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://api.khanect.health/v1';

export interface ApiError extends Error {
  status: number;
  data: unknown;
}

/**
 * Make an authenticated API request
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
  
  // Get auth headers
  const authHeaders = await getAuthHeader();
  
  // Merge headers
  const headers = {
    'Content-Type': 'application/json',
    ...authHeaders,
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // Handle 401 - token expired, attempt refresh once
  if (response.status === 401) {
    const newToken = await refreshAccessToken();
    
    if (newToken) {
      // Retry with new token
      const retryHeaders = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${newToken}`,
        ...options.headers,
      };
      
      const retryResponse = await fetch(url, {
        ...options,
        headers: retryHeaders,
      });

      if (!retryResponse.ok) {
        const error = await retryResponse.json().catch(() => ({}));
        const apiError = new Error(error.message || `API Error: ${retryResponse.status}`) as ApiError;
        apiError.status = retryResponse.status;
        apiError.data = error;
        throw apiError;
      }

      return retryResponse.json();
    } else {
      // Refresh failed, clear session
      await clearSession();
      throw new Error('Session expired');
    }
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    const apiError = new Error(error.message || `API Error: ${response.status}`) as ApiError;
    apiError.status = response.status;
    apiError.data = error;
    throw apiError;
  }

  // Handle empty response
  const contentType = response.headers.get('content-type');
  if (!contentType?.includes('application/json')) {
    return null as T;
  }

  return response.json();
}

// HTTP method helpers
export const api = {
  get: <T>(endpoint: string, options?: RequestInit) => 
    apiRequest<T>(endpoint, { ...options, method: 'GET' }),
  
  post: <T>(endpoint: string, data: unknown, options?: RequestInit) => 
    apiRequest<T>(endpoint, { ...options, method: 'POST', body: JSON.stringify(data) }),
  
  put: <T>(endpoint: string, data: unknown, options?: RequestInit) => 
    apiRequest<T>(endpoint, { ...options, method: 'PUT', body: JSON.stringify(data) }),
  
  patch: <T>(endpoint: string, data: unknown, options?: RequestInit) => 
    apiRequest<T>(endpoint, { ...options, method: 'PATCH', body: JSON.stringify(data) }),
  
  delete: <T>(endpoint: string, options?: RequestInit) => 
    apiRequest<T>(endpoint, { ...options, method: 'DELETE' }),
};

// Domain APIs
export const staffApi = {
  // Tasks
  getTasks: () => api.get('/staff/tasks'),
  getTask: (id: string) => api.get(`/staff/tasks/${id}`),
  updateTask: (id: string, data: unknown) => api.patch(`/staff/tasks/${id}`, data),
  completeTask: (id: string) => api.patch(`/staff/tasks/${id}/complete`, {}),
  
  // Rounds
  getRounds: () => api.get('/staff/rounds'),
  getRound: (id: string) => api.get(`/staff/rounds/${id}`),
  updateRound: (id: string, data: unknown) => api.patch(`/staff/rounds/${id}`, data),
  
  // Patients
  getPatients: () => api.get('/staff/patients'),
  getPatient: (id: string) => api.get(`/staff/patients/${id}`),
  updatePatient: (id: string, data: unknown) => api.patch(`/staff/patients/${id}`, data),
  
  // Inventory
  getInventory: () => api.get('/staff/inventory'),
  updateInventory: (id: string, data: unknown) => api.patch(`/staff/inventory/${id}`, data),
  
  // Alerts
  getAlerts: () => api.get('/staff/alerts'),
  acknowledgeAlert: (id: string) => api.patch(`/staff/alerts/${id}/acknowledge`, {}),
  
  // Scan
  scanBarcode: (barcode: string) => api.post('/staff/scan', { barcode }),
};
