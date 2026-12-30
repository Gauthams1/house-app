import { combineReducers, configureStore } from '@reduxjs/toolkit';
import type { EnhancedStore } from '@reduxjs/toolkit';
import { projectReducer } from './project-slice';
import { workspaceReducer } from './workspace-slice';
import { preferencesReducer } from './preferences-slice';
import { uiReducer } from './ui-slice';

const reducer = combineReducers({
  project: projectReducer,
  ui: uiReducer,
  preferences: preferencesReducer,
  workspace: workspaceReducer,
});
export type RootState = ReturnType<typeof reducer>;
export function createEditorStore(): EnhancedStore<RootState> {
  return configureStore({ reducer });
}
export type EditorStore = ReturnType<typeof createEditorStore>;
export type AppDispatch = EditorStore['dispatch'];
export { themeChanged, gridChanged, dimensionsChanged } from './ui-slice';
export { roomsAdapter } from './project-slice';

export * from './workspace-slice';
export { validElement, invalidElementReason } from './element-validity';
export { commandMessage } from './command-error';
export type { LengthFormat } from './element-validity';
export { typeNames } from './workspace-data';
export type { Element } from './workspace-data';
export type { ElementKind, PartType } from '@house/project-model';
export {
  assetCategory,
  elementIcon,
  elementLabel,
  kindName,
  partNames,
  roomOf,
} from '@house/project-model';

export { assetCatalog } from '@house/project-model';
export type { AssetRecord } from '@house/project-model';
export { assetCategoryName, isPlaceable, shortAssetName } from '@house/project-model';
export {
  assetCategories,
  assetOrigin,
  findAssets,
  isOffline,
} from '@house/project-model';
export type { AssetQuery, FoundAssets } from '@house/project-model';

export { preferencesChanged } from './preferences-slice';
export {
  preferencesSchema,
  defaultPreferences,
  resetWorkspacePreferences,
  parseProject,
  projectFileSchema,
} from '@house/project-model';
export type { Preferences, ProjectFile } from '@house/project-model';

export { newProject } from '@house/project-model';

export { projectFileOpened } from './project-actions';
export { historySteps } from './history/history-steps';
export type { HistoryStep } from './history/history-steps';

export { previewPiece, noPlaceReason } from './placing/piece-problem';
export {
  linkSize,
  openingWidth,
  partDefaults,
  roomSide,
  voidSize,
} from './placing/part-defaults';
export type { PartDefaults } from './placing/part-defaults';
export type { Piece, PieceOf, Place } from './placing/piece';

export { floorRanges, houseRanges, plotRanges } from './site/site-ranges';
export type { HouseField, PlotField, ValueRange } from './site/site-ranges';
