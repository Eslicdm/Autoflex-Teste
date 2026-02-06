import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getRawMaterials, createRawMaterial, deleteRawMaterial, updateRawMaterial as updateRawMaterialApi, RawMaterial } from '../services/ProductApiService';

interface RawMaterialsState {
    items: RawMaterial[];
    loading: boolean;
}

const initialState: RawMaterialsState = {
    items: [],
    loading: false
};

export const fetchRawMaterials = createAsyncThunk('rawMaterials/fetch', async () => {
  const response = await getRawMaterials();
  return response.data;
});

export const addRawMaterial =
    createAsyncThunk('rawMaterials/add', async (material: Omit<RawMaterial, 'id'>) => {
  const response = await createRawMaterial(material);
  return response.data;
});

export const updateRawMaterial =
    createAsyncThunk('rawMaterials/update', async ({ id, ...material }: RawMaterial) => {
  const response = await updateRawMaterialApi(id!, material);
  return response.data;
});

export const removeRawMaterial =
    createAsyncThunk('rawMaterials/remove', async (id: number) => {
  await deleteRawMaterial(id);
  return id;
});

const rawMaterialsSlice = createSlice({
  name: 'rawMaterials',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRawMaterials.fulfilled, (state, action: PayloadAction<RawMaterial[]>) => {
        state.items = action.payload;
      })
      .addCase(addRawMaterial.fulfilled, (state, action: PayloadAction<RawMaterial>) => {
        state.items.push(action.payload);
      })
      .addCase(updateRawMaterial.fulfilled, (state, action: PayloadAction<RawMaterial>) => {
        const index = state.items.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(removeRawMaterial.fulfilled, (state, action: PayloadAction<number>) => {
        state.items = state.items.filter(item => item.id !== action.payload);
      });
  },
});

export default rawMaterialsSlice.reducer;
