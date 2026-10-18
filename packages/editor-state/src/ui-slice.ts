import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

type Theme = 'light' | 'dark' | 'system';
interface UiState {
  theme: Theme;
  showGrid: boolean;
  selectedRoomId: string;
}
const initialState: UiState = { theme: 'system', showGrid: true, selectedRoomId: 'R01' };
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    gridChanged: (state, action: PayloadAction<boolean>): void => {
      state.showGrid = action.payload;
    },
    themeChanged: (state, action: PayloadAction<Theme>): void => {
      state.theme = action.payload;
    },
  },
});
export const uiReducer = uiSlice.reducer;
export const { themeChanged, gridChanged } = uiSlice.actions;
