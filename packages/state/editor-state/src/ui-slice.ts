import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

type Theme = 'light' | 'dark' | 'system';
/** What is written on the plan. Kept on this device, never in the project. */
export interface PlanText {
  names: boolean;
  dimensions: boolean;
}
interface UiState {
  theme: Theme;
  showGrid: boolean;
  planText: PlanText;
  selectedRoomId: string;
}
const initialState: UiState = {
  theme: 'system',
  showGrid: true,
  planText: { names: true, dimensions: true },
  selectedRoomId: 'R01',
};
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    gridChanged: (state, action: PayloadAction<boolean>): void => {
      state.showGrid = action.payload;
    },
    planTextChanged: (state, action: PayloadAction<Partial<PlanText>>): void => {
      Object.assign(state.planText, action.payload);
    },
    themeChanged: (state, action: PayloadAction<Theme>): void => {
      state.theme = action.payload;
    },
  },
});
export const uiReducer = uiSlice.reducer;
export const { themeChanged, gridChanged, planTextChanged } = uiSlice.actions;
