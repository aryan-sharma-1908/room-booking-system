import axios from 'axios';

const baseURL = 'http://localhost:5000/api';

const apiClient = axios.create({baseURL: baseURL})

apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config;
})

export default apiClient;