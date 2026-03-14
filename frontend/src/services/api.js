import axios from 'axios'

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
})

// Attach token automatically
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// Handle 401 globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            window.location.href = '/login'
        }
        return Promise.reject(error)
    }
)

// ---- Hierarchy cascade helpers ----
export const getDepartments = () => api.get('/departments').then(r => r.data)
export const getBranches = (deptId) => api.get(`/departments/${deptId}/branches`).then(r => r.data)
export const getLevels = (branchId) => api.get(`/branches/${branchId}/levels`).then(r => r.data)
export const getYears = (levelId) => api.get(`/academic-levels/${levelId}/years`).then(r => r.data)

export default api
