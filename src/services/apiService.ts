import axios from "axios";
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios"

interface Login {
    status: boolean,
    message: string,
    encrypted: string,
    Token: string,
    role: string
}

const apiClient: AxiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_ENDPOINT,
    timeout: 5000,
    headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use(
    (config) => {
        const userInfoString = localStorage.getItem("userInfo");
        let userInfo: Login | null = null;

        if (userInfoString) {
            try {
                userInfo = JSON.parse(userInfoString) as Login;
            } catch (error) {
                console.error("Error parsing userInfo from localStorage:", error);
                localStorage.removeItem("userInfo");
            }
        }

        // Ensure config.headers is not undefined before modifying it
        config.headers = config.headers || {};

        if (userInfo?.Token && typeof userInfo.Token === 'string' && config.url !== '/login') {
            config.headers.Authorization = `Bearer ${userInfo.Token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);
// Add response interceptor
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error("API error:", error);
        return Promise.reject(error);
    }
);

const apiService = {
    get: async <T>(resource: string, config?: AxiosRequestConfig): Promise<T> => {
        const response: AxiosResponse<T> = await apiClient.get(resource, config);
        return response.data;
    },
    post: async <T>(resource: string, data?: any): Promise<T> => {
        const response: AxiosResponse = await apiClient.post(resource, data);
        return response.data;
    },
    put: async <T>(resource: string, data?: any): Promise<T> => {
        const response: AxiosResponse<T> = await apiClient.put(resource, data);
        return response.data;
    },
    delete: async <T>(resource: string): Promise<T> => {
        const response: AxiosResponse<T> = await apiClient.delete(resource);
        return response.data;
    },
};

export default apiService;