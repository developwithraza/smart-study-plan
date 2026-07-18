import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api' })

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(r => r, err => {
  const url = err.config?.url || ''
  const is401 = err.response?.status === 401
  const isAuthRoute = url.includes('/auth/login') || url.includes('/auth/register') || url.includes('/contact') || url.includes('/suggestion')
  if (is401 && !isAuthRoute) { localStorage.clear(); window.location.href = '/login' }
  return Promise.reject(err)
})

// Auth
export const register = (d) => api.post('/auth/register', d)
export const login    = (d) => api.post('/auth/login', d)

// User
export const getProfile    = ()  => api.get('/user/profile')
export const updateProfile = (d) => api.put('/user/profile', d)

// Plans
export const getActivePlan   = ()        => api.get('/plans/active')
export const getAllPlans      = ()        => api.get('/plans')
export const generatePlan    = (data = {}) => api.post('/plans/generate', data)
export const toggleSlot      = (pid,sid,completed) => api.patch(`/plans/${pid}/slots/${sid}`, { completed })

// Sessions
export const getSessions   = (params) => api.get('/sessions', { params })
export const saveSession   = (d)      => api.post('/sessions', d)
export const deleteSession = (id)     => api.delete(`/sessions/${id}`)

// Analytics
export const getAnalytics = () => api.get('/analytics/summary')

// Landing
export const submitContact    = (d) => api.post('/contact', d)
export const submitSuggestion = (d) => api.post('/suggestion', d)
