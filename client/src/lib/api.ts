import axios from 'axios'

const API_URL = 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

// Handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server returned an error
      const message = error.response.data?.message || 'Something went wrong'
      const errors = error.response.data?.errors || []
      
      // If there are validation errors, combine them
      if (errors.length > 0) {
        const errorMessages = errors.map((e: any) => e.msg || e.message).join(', ')
        throw new Error(errorMessages)
      }
      
      throw new Error(message)
    } else if (error.request) {
      // No response from server
      throw new Error('Cannot connect to server. Please check your connection.')
    }
    throw error
  }
)

export default api