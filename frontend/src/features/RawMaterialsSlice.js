import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getRawMaterials, createRawMaterial, deleteRawMaterial, updateRawMaterial as updateRawMaterialApi } from '../services/ProductApiService';

export const fetchRawMaterials = createAsyncThunk('rawMaterials/fetch', async () => {
  const response = await getRawMaterials();
  return response.data;
});

export const addRawMaterial = createAsyncThunk('rawMaterials/add', async (material) => {
  const response = await createRawMaterial(material);
  return response.data;
});

export const updateRawMaterial = createAsyncThunk('rawMaterials/update', async ({ id, ...material }) => {
  const response = await updateRawMaterialApi(id, material);
  return response.data;
});

export const removeRawMaterial = createAsyncThunk('rawMaterials/remove', async (id) => {
  await deleteRawMaterial(id);
  return id;
});

const rawMaterialsSlice = createSlice({
  name: 'rawMaterials',
  initialState: { items: [], loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRawMaterials.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(addRawMaterial.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updateRawMaterial.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(removeRawMaterial.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.id !== action.payload &&
            item.code !== action.payload);
      });
  },
});

export default rawMaterialsSlice.reducer;
