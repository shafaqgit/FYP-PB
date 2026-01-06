import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:2000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  signin: (credentials) => api.post('/admin/signin', credentials),
  signup: (data) => api.post('/admin/signup', data),
};

// Questions API
export const questionsAPI = {
  getAll: () => api.get('/viewquestion'),
  add: (question) => api.post('/addQuestion', question),
  uploadFile: (formData) => {
    return api.post('/Parser', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  uploadList: (quesList) => api.post('/uploadQuesList', { quesList }),
};

// Topics API
export const topicsAPI = {
  getAll: () => api.get('/viewTopic'),
  add: (topic) => api.post('/addTopic', topic),
  delete: (id) => api.delete(`/deleteTopic/${id}`),
};

// Categories API
export const categoriesAPI = {
  add: (category) => api.post('/addCategory', category),
};

// Difficulties API
export const difficultiesAPI = {
  add: (difficulty) => api.post('/addDifficulty', difficulty),
};

// Users API
export const usersAPI = {
  getAll: () => api.get('/users'),
  update: (id, data) => api.put(`/${id}/edit`, data),
};

export default api;

