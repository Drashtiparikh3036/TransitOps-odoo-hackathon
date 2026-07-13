import axiosInstance from './axiosInstance.js';

export const notificationApi = {
  list: () => axiosInstance.get('/notifications'),
  getUnreadCount: () => axiosInstance.get('/notifications/unread-count'),
  markAllRead: () => axiosInstance.patch('/notifications/read-all'),
  markRead: (id) => axiosInstance.patch(`/notifications/${id}/read`),
};
export default notificationApi;
