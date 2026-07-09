import { createCrudService } from "./apiCrud";
import axiosClient from "../api/axiosClient";

const crudService = createCrudService("/banners");

export default {
  ...crudService,
  getActive: () => axiosClient.get("/banners/active")
};
