import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080',
});

export interface RawMaterial {
    id?: number;
    code: string;
    name: string;
    stockQuantity: number;
}

export interface Product {
    id?: number;
    code: string;
    name: string;
    value: number;
    composition?: ProductComposition[];
}

export interface ProductComposition {
    id?: number;
    product?: Product;
    rawMaterial: RawMaterial;
    quantityRequired: number;
}

export interface ProductionSuggestion {
    code: string;
    product: string;
    unitValue: number;
    producibleQuantity: number;
    totalValue: number;
}

export interface DashboardData {
    suggestions: ProductionSuggestion[];
    totalValue: number;
}

// Products
export const getProducts = () => api.get<Product[]>('/products');
export const createProduct =
    (product: Omit<Product, 'id'>) => api.post<Product>('/products', product);
export const updateProduct =
    (id: number, product: Partial<Product>) => api.put<Product>(`/products/${id}`, product);
export const deleteProduct = (id: number | string) => api.delete(`/products/${id}`);

// Raw Materials
export const getRawMaterials = () => api.get<RawMaterial[]>('/raw-materials');
export const createRawMaterial =
    (material: Omit<RawMaterial, 'id'>) => api.post<RawMaterial>('/raw-materials', material);
export const updateRawMaterial = (id: number, material: Partial<RawMaterial>) =>
    api.put<RawMaterial>(`/raw-materials/${id}`, material);
export const deleteRawMaterial = (id: number) => api.delete(`/raw-materials/${id}`);

// Production / Dashboard
export const getProductionSuggestions =
    () => api.get<ProductionSuggestion[] | DashboardData>('/dashboard');

// Product Compositions
export const getProductCompositions =
    () => api.get<ProductComposition[]>('/product-compositions');
export const createProductComposition = (composition: {
    product: { id: number },
    rawMaterial: { id: number },
    quantityRequired: number }
) => api.post<ProductComposition>('/product-compositions', composition);
export const getProductCompositionsByProduct = (productId: number) =>
    api.get<ProductComposition[]>(`/product-compositions/product/${productId}`);
export const deleteProductComposition = (id: number) =>
    api.delete(`/product-compositions/${id}`);

export default api;
