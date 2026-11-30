import { projectFileOpened } from './project-actions';
import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { defaultPreferences, preferencesSchema } from '@house/project-model';
const slice = createSlice({
  name: 'preferences',
  initialState: defaultPreferences,
  extraReducers: (builder): void => {
    builder.addCase(projectFileOpened, (state, action): void => {
      state.projectName = action.payload.name;
    });
  },
  reducers: {
    preferencesChanged: (state, action: PayloadAction<unknown>): typeof state => {
      const result = preferencesSchema.safeParse(action.payload);
      return result.success ? result.data : state;
    },
  },
});
export const preferencesReducer = slice.reducer;
export const { preferencesChanged } = slice.actions;
