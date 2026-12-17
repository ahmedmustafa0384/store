import axiosInstance from "../axiosConfig/axiosConfig";

export const couponService = {
  getCoupons: async () => {
    const response = await axiosInstance.get("/coupons");
    return response.data;
  },
  validateCoupon: async (payload) => {
    const response = await axiosInstance.post("/coupons/validate", payload);
    return response.data;
  },
  createCoupon: async (couponData) => {
    const response = await axiosInstance.post("/coupons", couponData);
    return response.data;
  },
  deleteCoupon: async (id) => {
    const response = await axiosInstance.delete(`/coupons/${id}`);
    return response.data;
  },
};
