import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// Create axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;

export const authAPI = {
    register: (payload) => api.post('/auth/register', payload),
    login: (payload) => api.post('/auth/login', payload),
    me: () => api.get('/auth/me'),
    resetPasswordRequest: (payload) => api.post('/auth/forget-password', payload),
    resetPassword: (token, payload) => api.post(`/auth/reset-password/${token}`, payload),
};

export const userAPI = {
    updateProfile: (payload) => api.put('/users/profile', payload),
    updatePreferences: (payload) => api.put('/users/preferences', payload),
    changePassword: (payload) => api.put('/users/change-password', payload),
};

export const pantryAPI = {
    list: (params) => api.get('/pantry', { params }),
    stats: () => api.get('/pantry/stats'),
    add: (payload) => api.post('/pantry', payload),
    update: (id, payload) => api.put(`/pantry/${id}`, payload),
    remove: (id) => api.delete(`/pantry/${id}`),
};

export const recipeAPI = {
    generate: (payload) => api.post('/recipes/generate', payload),
    list: () => api.get('/recipes'),
    getById: (id) => api.get(`/recipes/${id}`),
    create: (payload) => api.post('/recipes', payload),
    update: (id, payload) => api.put(`/recipes/${id}`, payload),
    remove: (id) => api.delete(`/recipes/${id}`),
};

export const mealPlanAPI = {
    list: (params) => api.get('/meal-plans', { params }),
    add: (payload) => api.post('/meal-plans', payload),
    remove: (id) => api.delete(`/meal-plans/${id}`),
    addToShopping: (id) => api.post(`/meal-plans/${id}/add-to-shopping`),
};
    
export const shoppingAPI = {
    list: () => api.get('/shopping-list'),
    add: (payload) => api.post('/shopping-list', payload),
    update: (id, payload) => api.put(`/shopping-list/${id}`, payload),
    remove: (id) => api.delete(`/shopping-list/${id}`),
    clearChecked: () => api.delete('/shopping-list/checked/clear'),
    checkedToPantry: () => api.post('/shopping-list/checked/to-pantry'),
};
