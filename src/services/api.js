import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'https://milleraidelivery.co.uk/api';
const api = axios.create({ baseURL: BASE_URL, timeout: 10000 });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('restaurantToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const restaurantLogin = (data) => api.post('/restaurants/auth/login', data);
export const getIncomingOrders = () => api.get('/restaurants/orders/incoming');
export const getActiveOrders = () => api.get('/restaurants/orders/active');
export const getOrderHistory = () => api.get('/restaurants/orders/history');
export const acceptOrder = (id) => api.post(`/restaurants/orders/${id}/accept`);
export const rejectOrder = (id, reason) => api.post(`/restaurants/orders/${id}/reject`, { reason });
export const updateOrderReady = (id) => api.post(`/restaurants/orders/${id}/ready`);
export const getEarnings = (period) => api.get(`/restaurants/earnings?period=${period}`);
export const getRestaurantProfile = () => api.get('/restaurants/profile');
export const updateRestaurantProfile = (data) => api.put('/restaurants/profile', data);

export default api;
