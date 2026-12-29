import axios from 'axios';

const resolveApiBaseUrl = (
    configuredUrl,
    developmentUrl,
    variableName,
    productionUrl
) => {
    const normalizedUrl = configuredUrl?.trim().replace(/\/+$/, '');

    if (normalizedUrl) {
        return normalizedUrl;
    }

    if (import.meta.env.DEV) {
        return developmentUrl;
    }

    if (productionUrl) {
        return productionUrl;
    }

    console.error(`${variableName} must be set for the production build.`);
    return '';
};

export const AuthAPI = axios.create({
    baseURL: resolveApiBaseUrl(
        import.meta.env.VITE_AUTH_API_URL,
        'http://localhost:5001',
        'VITE_AUTH_API_URL',
        'https://system-design-app-auth-service-server-1.onrender.com'
    ),
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const FeedAPI = axios.create({
    baseURL: resolveApiBaseUrl(
        import.meta.env.VITE_FEED_API_URL,
        'http://localhost:6001',
        'VITE_FEED_API_URL'
    ),
});

export const ProfileAPI = axios.create({
    baseURL: resolveApiBaseUrl(
        import.meta.env.VITE_PROFILE_API_URL,
        'http://localhost:7001',
        'VITE_PROFILE_API_URL'
    ),
});

AuthAPI.interceptors.request.use((config) => {
    const token = localStorage.getItem('Token');
    if (token) {
        config.headers.Authorization = token;
    }
    return config;
});

export const registerUser = (data) =>
    AuthAPI.post('/auth/create-account', data);
export const loginUser = (data) => AuthAPI.post('/auth/login', data);
export const forgotPassword = (data) =>
    AuthAPI.post('/auth/forgot-password', data);
export const validateUser = (data) => AuthAPI.get('/auth/validate-user', data);
