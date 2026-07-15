import { createCrudService } from "./apiCrud";
import axiosClient from "../api/axiosClient";

const crudService = createCrudService("/news");

export default {
  ...crudService,
  getActive: () => axiosClient.get("/news/active"),
  getByCategory: (categoryId) => axiosClient.get(`/news/category/${categoryId}`),
  getActiveByCategoryId: (categoryId) => axiosClient.get(`/news/category/${categoryId}/active`),
  getBySlug: (slug) => axiosClient.get(`/news/slug/${slug}`),
};
