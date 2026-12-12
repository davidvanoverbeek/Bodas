import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
    throw new Error("VITE_API_URL no está configurada.");
}

export const api = axios.create({
    baseURL: API_URL,
    timeout: 30000,
    headers: {
        "Content-Type": "application/json"
    }
});

let currentAccessToken: string | null = null;

export function setAccessToken(token: string | null) {
    currentAccessToken = token;
}

api.interceptors.request.use((config) => {
    if (currentAccessToken) {
        config.headers.Authorization = `Bearer ${currentAccessToken}`;
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (
            error.response?.status === 401 &&
            currentAccessToken
        ) {
            currentAccessToken = null;

            window.dispatchEvent(
                new Event("auth:expired")
            );
        }

        return Promise.reject(error);
    }
);

