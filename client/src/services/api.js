import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const getTenders = (params = {}) => {
  return api.get('/tenders', { params });
};

export const getTender = (id) => {
  return api.get(`/tenders/${id}`);
};

export const getStats = () => {
  return api.get('/tenders/stats/summary');
};

export const getNotifications = (params = {}) => {
  return api.get('/notifications', { params });
};

export const getUnreadCount = () => {
  return api.get('/notifications/unread/count');
};

export const markNotificationAsRead = (id) => {
  return api.put(`/notifications/${id}/read`);
};

export default api;

