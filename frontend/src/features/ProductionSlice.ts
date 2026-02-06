import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getProductionSuggestions, ProductionSuggestion, DashboardData } from '../services/ProductApiService';

interface ProductionState {
    items: ProductionSuggestion[];
    totalValue: number;
    loading: boolean;
}

const initialState: ProductionState = {
    items: [],
    totalValue: 0,
    loading: false
};

export const fetchProductionData = createAsyncThunk('production/fetch', async () => {
  const response = await getProductionSuggestions();
  return response.data;
});

const productionSlice = createSlice({
  name: 'production',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProductionData.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProductionData.fulfilled,
          (state, action: PayloadAction<ProductionSuggestion[] | DashboardData>) => {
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
