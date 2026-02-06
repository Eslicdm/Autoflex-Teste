import { configureStore } from '@reduxjs/toolkit';
import productionReducer from './features/ProductionSlice';
import productsReducer from './features/ProductsSlice';
import rawMaterialsReducer from './features/RawMaterialsSlice';

export const store = configureStore({
  reducer: {
    production: productionReducer,
    products: productsReducer,
    rawMaterials: rawMaterialsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
