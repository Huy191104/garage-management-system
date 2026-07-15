import { createCrudService } from "./apiCrud";
import axiosClient from "../api/axiosClient";

const crudService = createCrudService("/promotions");

export default {
  ...crudService,
  getActive: () => axiosClient.get("/promotions/active"),
  getByCode: (code, repairOrderId) => axiosClient.get(`/promotions/code/${code}`, { params: { repairOrderId } })
};
