import { createEntityAdapter, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { starterRoom } from '@house/project-model';
import type { Room } from '@house/project-model';

export const roomsAdapter = createEntityAdapter<Room>();
const initialState = roomsAdapter.setAll(roomsAdapter.getInitialState(), [starterRoom]);
const projectSlice = createSlice({
  name: 'project',
  initialState,
  reducers: {
    roomReplaced: (state, action: PayloadAction<Room>): void => {
      roomsAdapter.setOne(state, action.payload);
    },
  },
});
export const projectReducer = projectSlice.reducer;
export const { roomReplaced } = projectSlice.actions;
