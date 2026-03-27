import axios from 'axios';

export const apiClient = axios.create({
  // Для разработки/мока ходим на тот же origin (MSW перехватывает такие запросы).
  // Для реального backend задайте `VITE_API_URL` (например, `http://localhost:4000`).
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message || error?.message || 'Ошибка при выполнении запроса.';
    return Promise.reject(new Error(message));
  },
);
