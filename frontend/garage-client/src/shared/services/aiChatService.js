import axiosClient from "../api/axiosClient";

export default {
  sendMessage: (message, history = []) => {
    return axiosClient.post("/ai/chat", { message, history });
  }
};
