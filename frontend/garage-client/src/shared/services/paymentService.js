import axiosClient from "../api/axiosClient";

const paymentService = {
  createPayment(invoiceId) {
    return axiosClient.get(`/payment/create-vnpay-payment/${invoiceId}`);
  },
  verifyPayment(params) {
    return axiosClient.get(`/payment/verify-vnpay-payment`, { params });
  }
};

export default paymentService;
