import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth
export const authApi = {
  login: (data: { usernameOrEmail: string; password: string }) =>
    api.post('/auth/login', data),
  register: (data: { username: string; email: string; password: string; fullName: string }) =>
    api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
  updateProfile: (data: { fullName: string; email?: string }) =>
    api.put('/auth/profile', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put('/auth/change-password', data),
  forgotPassword: (email: string) =>
    api.post(`/auth/forgot-password?email=${encodeURIComponent(email)}`),
}

// Dashboard
export const dashboardApi = {
  get: () => api.get('/dashboard'),
}

// Requirements
export const requirementsApi = {
  createFromText: (data: { title: string; content: string }) =>
    api.post('/requirements/text', data),
  createFromFile: (title: string, file: File) => {
    const form = new FormData()
    form.append('title', title)
    form.append('file', file)
    return api.post('/requirements/file', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  getAll: (page = 0, size = 10, q?: string) =>
    api.get('/requirements', { params: { page, size, q } }),
  getById: (id: number) => api.get(`/requirements/${id}`),
  delete: (id: number) => api.delete(`/requirements/${id}`),
}

// Test Cases
export const testCasesApi = {
  generate: (requirementId: number, types?: string[]) =>
    api.post('/test-cases/generate', { requirementId, types }),
  create: (data: unknown) => api.post('/test-cases', data),
  update: (id: number, data: unknown) => api.put(`/test-cases/${id}`, data),
  duplicate: (id: number) => api.post(`/test-cases/${id}/duplicate`),
  delete: (id: number) => api.delete(`/test-cases/${id}`),
  search: (page = 0, size = 20, q?: string, type?: string, priority?: string) =>
    api.get('/test-cases', { params: { page, size, q, type, priority } }),
  getById: (id: number) => api.get(`/test-cases/${id}`),
}

// Test Executions
export const executionsApi = {
  create: (data: { title: string; description?: string; environment?: string; browser?: string; os?: string; buildVersion?: string; testCaseIds: number[] }) =>
    api.post('/executions', data),
  getAll: (page = 0, size = 10) => api.get('/executions', { params: { page, size } }),
  getById: (id: number) => api.get(`/executions/${id}`),
  updateResult: (executionId: number, resultId: number, data: { status: string; notes?: string; actualResult?: string; executionTimeSeconds?: number }) =>
    api.put(`/executions/${executionId}/results/${resultId}`, data),
  complete: (id: number) => api.post(`/executions/${id}/complete`),
}

// Bug Reports
export const bugsApi = {
  generate: (data: unknown) => api.post('/bugs/generate', data),
  create: (data: unknown) => api.post('/bugs', data),
  update: (id: number, data: unknown) => api.put(`/bugs/${id}`, data),
  delete: (id: number) => api.delete(`/bugs/${id}`),
  search: (page = 0, size = 20, q?: string, status?: string, severity?: string) =>
    api.get('/bugs', { params: { page, size, q, status, severity } }),
  getById: (id: number) => api.get(`/bugs/${id}`),
}

// Coverage
export const coverageApi = {
  analyze: (requirementId: number) => api.get(`/coverage/analyze/${requirementId}`),
}

// Chat
export const chatApi = {
  send: (message: string, sessionId: string) =>
    api.post('/chat', { message, sessionId }),
  getHistory: (sessionId: string) => api.get(`/chat/history/${sessionId}`),
}

// Screenshot
export const screenshotApi = {
  analyze: (file: File, context?: string) => {
    const form = new FormData()
    form.append('screenshot', file)
    if (context) form.append('context', context)
    return api.post('/screenshot/analyze', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

// Export
export const exportApi = {
  testCasesExcel: (params?: { q?: string; type?: string; priority?: string }) =>
    api.get('/export/test-cases/excel', { params, responseType: 'blob' }),
  testCasesMarkdown: (params?: { q?: string; type?: string; priority?: string }) =>
    api.get('/export/test-cases/markdown', { params, responseType: 'blob' }),
  testCasesJson: (params?: { q?: string; type?: string; priority?: string }) =>
    api.get('/export/test-cases/json', { params, responseType: 'blob' }),
  bugsExcel: (params?: { q?: string; status?: string; severity?: string }) =>
    api.get('/export/bugs/excel', { params, responseType: 'blob' }),
  bugsMarkdown: (params?: { q?: string; status?: string; severity?: string }) =>
    api.get('/export/bugs/markdown', { params, responseType: 'blob' }),
  bugsJson: (params?: { q?: string; status?: string; severity?: string }) =>
    api.get('/export/bugs/json', { params, responseType: 'blob' }),
}

export default api
