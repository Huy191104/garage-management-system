import axiosClient from "../api/axiosClient";

export function createCrudService(path) {
  return {
    getAll(params) {
      return axiosClient.get(path, { params });
    },
    getById(id) {
      return axiosClient.get(`${path}/${id}`);
    },
    create(data) {
      return axiosClient.post(path, data);
    },
    update(id, data) {
      return axiosClient.put(`${path}/${id}`, data);
    },
    remove(id) {
      return axiosClient.delete(`${path}/${id}`);
    },
  };
}
