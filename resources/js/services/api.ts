import axios from 'axios';

// Detect if we are running in the local Vite dev server or on the Laravel host
const isLocalVite = window.location.port === '5173';
const API_URL = isLocalVite ? 'http://localhost:8000' : '';

const api = axios.create({
    baseURL: API_URL,
    withCredentials: true,
    headers: {
        'X-Requested-With': 'XMLHttpRequest',
        'Accept': 'application/json',
    }
});

// Axios interceptor to handle errors globally (e.g. session timeout)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 419) {
            // CSRF Token Mismatch - reload session
            window.location.reload();
        }
        return Promise.reject(error);
    }
);

export const getCsrfCookie = async () => {
    return api.get('/sanctum/csrf-cookie');
};

export default api;
