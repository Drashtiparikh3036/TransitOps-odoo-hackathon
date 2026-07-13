import axiosInstance from './axiosInstance.js';

export const assignmentapi = {
  list: (params) => axiosInstance.get('/assignments', { params }),
  getById: (id) => axiosInstance.get(`/assignments/${id}`),
  create: (data) => axiosInstance.post('/assignments', data),
  update: (id, data) => axiosInstance.put(`/assignments/${id}`, data),
  end: (id, data) => axiosInstance.patch(`/assignments/${id}/end`, data),
};
export default assignmentapi;
