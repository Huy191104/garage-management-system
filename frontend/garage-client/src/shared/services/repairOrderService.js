import axiosClient from "../api/axiosClient";

const repairOrderService = {

    getAll(params) {
        return axiosClient.get("/repair-orders", { params });
    },

    getById(id) {
        return axiosClient.get(`/repair-orders/${id}`);
    },

    create(data) {
        return axiosClient.post("/repair-orders", data);
    },

    update(id, data) {
        return axiosClient.put(`/repair-orders/${id}`, data);
    },

    remove(id) {
        return axiosClient.delete(`/repair-orders/${id}`);
    },

    sendCreatedEmail(id) {
        return axiosClient.post(`/repair-orders/${id}/send-created-email`);
    }

};

export default repairOrderService;