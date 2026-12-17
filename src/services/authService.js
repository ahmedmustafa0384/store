import axiosInstance from "../axiosConfig/axiosConfig";

export const authService = {
  login: async (credentials) => {
    const response = await axiosInstance.post("/users/login", credentials);
    return response.data;
  },
  register: async (userData) => {
    const response = await axiosInstance.post("/users/register", userData);
    return response.data;
  },
};
