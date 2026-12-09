import axios from 'axios';

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || '',
    headers: { 'Content-Type': 'application/json' },
});

axiosInstance.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    config.headers = config.headers || {};
    if (token) config.headers.Authorization = `Bearer ${token}`;
    else delete config.headers.Authorization;

    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
        if (typeof config.headers.delete === 'function') config.headers.delete('Content-Type');
        else delete config.headers['Content-Type'];
    }
    return config;
});

axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        const requestUrl = error.config?.url || '';
        const isAuthSubmission = /\/users\/(login|register)(\?|$)/.test(requestUrl);
        if (error.response?.status === 401 && localStorage.getItem('token') && !isAuthSubmission) {
            localStorage.removeItem('token');
            localStorage.removeItem('userData');
            window.dispatchEvent(new Event('auth:expired'));
            if (window.location.pathname !== '/login') window.location.assign('/login');
        }
        return Promise.reject(error);
    },
);

export default axiosInstance;
