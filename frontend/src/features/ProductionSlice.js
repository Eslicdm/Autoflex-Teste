import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getProductionSuggestions } from '../services/ProductApiService';

export const fetchProductionData = createAsyncThunk('production/fetch', async () => {
  const response = await getProductionSuggestions();
  return response.data;
});

const productionSlice = createSlice({
  name: 'production',
  initialState: { items: [], totalValue: 0, loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProductionData.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProductionData.fulfilled, (state, action) => {
        state.loading = false;
        if (Array.isArray(action.payload)) {
            state.items = action.payload;
            state.totalValue =
                action.payload.reduce((acc, item) => acc + (item.totalValue || 0), 0);
        } else {
            state.items = action.payload.suggestions || [];
            state.totalValue = action.payload.totalValue || 0;
        }
      })
      .addCase(fetchProductionData.rejected, (state) => {
        state.loading = false;
      });
  },
});

export default productionSlice.reducer;
