import axiosInstance from "../axiosConfig/axiosConfig";

export const userService = {
  getUsers: async () => {
    const response = await axiosInstance.get("/users");
    return response.data;
  },
  getUserById: async (id) => {
    const response = await axiosInstance.get(`/users/${id}`);
    return response.data;
  },
  updateUser: async (id, userData) => {
    const response = await axiosInstance.put(`/users/${id}`, userData);
    return response.data;
  },
  updatePassword: async (id, passwordData) => {
    const response = await axiosInstance.put(`/users/${id}/password`, passwordData);
    return response.data;
  },
  deleteUser: async (id) => {
    const response = await axiosInstance.delete(`/users/${id}`);
    return response.data;
  },
  getAddresses: async (userId) => {
    const response = await axiosInstance.get(`/users/${userId}/addresses`);
    return response.data;
  },
  addAddress: async (userId, addressData) => {
    const response = await axiosInstance.post(`/users/${userId}/addresses`, addressData);
    return response.data;
  },
  deleteAddress: async (userId, addrId) => {
    const response = await axiosInstance.delete(`/users/${userId}/addresses/${addrId}`);
    return response.data;
  },
  getWishlist: async (userId) => {
    const response = await axiosInstance.get(`/users/${userId}/wishlist`);
    return response.data;
  },
  addToWishlist: async (userId, productId) => {
    const response = await axiosInstance.post(`/users/${userId}/wishlist`, { productId });
    return response.data;
  },
  removeFromWishlist: async (userId, productId) => {
    const response = await axiosInstance.delete(`/users/${userId}/wishlist/${productId}`);
    return response.data;
  },
};
