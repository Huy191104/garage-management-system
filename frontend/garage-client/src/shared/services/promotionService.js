import { createCrudService } from "./apiCrud";
import axiosClient from "../api/axiosClient";

const crudService = createCrudService("/promotions");

export default {
  ...crudService,
  getActive: () => axiosClient.get("/promotions/active")
};
