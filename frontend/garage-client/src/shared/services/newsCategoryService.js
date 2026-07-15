import { createCrudService } from "./apiCrud";

export default {
  ...createCrudService("/news-categories"),
};
