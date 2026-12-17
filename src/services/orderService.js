import axiosInstance from "../axiosConfig/axiosConfig";

export const orderService = {
  getAllOrders: async () => {
    const response = await axiosInstance.get("/orders");
    return response.data;
  },
  getOrdersByUser: async (userId) => {
    const response = await axiosInstance.get(`/orders/user/${userId}`);
    return response.data;
  },
  createOrder: async (orderData) => {
    const response = await axiosInstance.post("/orders", orderData);
    return response.data;
  },
  cancelOrder: async (orderId) => {
    const response = await axiosInstance.post(`/orders/${orderId}/cancel`);
    return response.data;
  },
  getPaymentStatus: async (orderId) => {
    const response = await axiosInstance.get(`/orders/${orderId}/payment-status`);
    return response.data;
  },
  createRetryCheckoutSession: async (orderId) => {
    const response = await axiosInstance.post(`/orders/${orderId}/checkout-session`);
    return response.data;
  },
  updateOrderStatus: async (orderId, statusData) => {
    const response = await axiosInstance.put(`/orders/${orderId}/status`, statusData);
    return response.data;
  },
  getAnalytics: async () => {
    const response = await axiosInstance.get("/orders/analytics");
    return response.data;
  },
};
