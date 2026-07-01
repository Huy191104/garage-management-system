import { createCrudService } from "./apiCrud";
import axiosClient from "../api/axiosClient";

const partService = {
  ...createCrudService("/parts"),
  uploadImage(file) {
    const formData = new FormData();
    formData.append("file", file);
    return axiosClient.post("/parts/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
};

export default partService;
