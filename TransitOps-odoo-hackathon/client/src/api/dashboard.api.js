import axiosInstance from './axiosInstance.js';

export const dashboardApi = {
  getStats: () => axiosInstance.get('/dashboard'),
};
export default dashboardApi;
