import axiosInstance from "../axiosConfig/axiosConfig";

export const productService = {
  getProducts: async (config = {}) => {
    const response = await axiosInstance.get("/products", config);
    return response.data;
  },
  getProductById: async (id) => {
    const response = await axiosInstance.get(`/products/${id}`);
    return response.data;
  },
  createProduct: async (productData, config = {}) => {
    const response = await axiosInstance.post("/products", productData, config);
    return response.data;
  },
  updateProduct: async (id, productData, config = {}) => {
    const response = await axiosInstance.put(`/products/${id}`, productData, config);
    return response.data;
  },
  deleteProduct: async (id) => {
    const response = await axiosInstance.delete(`/products/${id}`);
    return response.data;
  },
  rateProduct: async (id, rating) => {
    const response = await axiosInstance.patch(`/products/${id}/rating`, { rating });
    return response.data;
  },
  getCategories: async () => {
    const response = await axiosInstance.get("/categories");
    return response.data;
  },
  createCategory: async (categoryData) => {
    const response = await axiosInstance.post("/categories", categoryData);
    return response.data;
  },
  deleteCategory: async (id) => {
    const response = await axiosInstance.delete(`/categories/${id}`);
    return response.data;
  },
};
