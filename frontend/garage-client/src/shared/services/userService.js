import { createCrudService } from "./apiCrud";
import axiosClient from "../api/axiosClient";

const baseService = createCrudService("/users");

const userService = {
  ...baseService,
  changePassword(id, data) {
    return axiosClient.put(`/users/${id}/change-password`, data);
  }
};

export default userService;
