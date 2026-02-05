import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080',
});

// Products
export const getProducts = () => api.get('/products');
export const createProduct = (product) => api.post('/products', product);
export const updateProduct = (id, product) => api.put(`/products/${id}`, product);
export const deleteProduct = (id) => api.delete(`/products/${id}`);

// Raw Materials
export const getRawMaterials = () => api.get('/raw-materials');
export const createRawMaterial = (material) => api.post('/raw-materials', material);
export const updateRawMaterial = (id, material) => api.put(`/raw-materials/${id}`, material);
export const deleteRawMaterial = (id) => api.delete(`/raw-materials/${id}`);

// Production / Dashboard
export const getProductionSuggestions = () => api.get('/dashboard');

// Product Compositions
export const getProductCompositions = () => api.get('/product-compositions');
export const createProductComposition =
    (composition) => api.post('/product-compositions', composition);
export const getProductCompositionsByProduct =
    (productId) => api.get(`/product-compositions/product/${productId}`);
export const deleteProductComposition = (id) => api.delete(`/product-compositions/${id}`);

export default api;
