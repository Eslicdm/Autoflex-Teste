import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { 
  getProducts, 
  createProduct, 
  deleteProduct, 
  updateProduct as updateProductApi, 
  createProductComposition,
  getProductCompositions,
  getProductCompositionsByProduct,
  deleteProductComposition
} from '../services/ProductApiService';

export const fetchProducts = createAsyncThunk('products/fetch', async () => {
  const [productsRes, compositionsRes] = await Promise.all([
    getProducts(),
    getProductCompositions()
  ]);

  // Merge compositions into their respective products
  return productsRes.data.map(product => ({
    ...product,
    composition: compositionsRes.data.filter(c => c.product?.id === product.id)
  }));
});

export const addProduct = createAsyncThunk('products/add', async (product) => {
  // Separate composition from the main product data
  const { composition, ...productData } = product;
  
  const response = await createProduct(productData);
  const createdProduct = response.data;

  if (composition && composition.length > 0) {
    await Promise.all(composition.map(comp => 
      createProductComposition({
        product: { id: createdProduct.id },
        rawMaterial: { id: comp.rawMaterial.id },
        quantityRequired: comp.quantityRequired
      })
    ));
  }

  // Return the product with the composition attached so the UI updates correctly
  return { ...createdProduct, composition };
});

export const updateProduct =
    createAsyncThunk('products/update', async ({ id, ...product }) => {
  const { composition, ...productData } = product;

  const response = await updateProductApi(id, productData);
  const updatedProduct = response.data;

  // Delete all existing and re-create (the simplest strategy for full sync)
  const existingCompsRes = await getProductCompositionsByProduct(id);
  await Promise.all(existingCompsRes.data.map(c => deleteProductComposition(c.id)));

  if (composition && composition.length > 0) {
    await Promise.all(composition.map(comp => 
      createProductComposition({
        product: { id: id },
        rawMaterial: { id: comp.rawMaterial.id },
        quantityRequired: comp.quantityRequired
      })
    ));
  }

  return { ...updatedProduct, composition };
});

export const removeProduct = createAsyncThunk('products/remove', async (id) => {
  await deleteProduct(id);
  return id;
});

const productsSlice = createSlice({
  name: 'products',
  initialState: { items: [], loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(addProduct.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(removeProduct.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.id !== action.payload
            && item.code !== action.payload);
      });
  },
});

export default productsSlice.reducer;
