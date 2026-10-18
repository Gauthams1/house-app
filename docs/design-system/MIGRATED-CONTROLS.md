# Feature control migration

87 feature modules migrated to shared controls; checkbox, range, menu and staged-field
adapters were integrated explicitly. Layout/domain modules retain ownership.

| Module                                                                          | Shared controls             |
| ------------------------------------------------------------------------------- | --------------------------- |
| packages/project-browser/src/navigation/ArrivalLinks.tsx                        | Button                      |
| packages/project-browser/src/tree/ProjectTree.tsx                               | Input                       |
| packages/project-browser/src/tree/TreeRows.tsx                                  | Button                      |
| packages/building-controls/src/building/BuildingControls.tsx                    | Button                      |
| packages/building-controls/src/building/NewHouseDialog.tsx                      | Input, Button               |
| packages/building-controls/src/circulation/CirculationPlacement.tsx             | Button                      |
| packages/building-controls/src/levels/LevelActions.tsx                          | Button                      |
| packages/building-controls/src/levels/LevelDeleteDialog.tsx                     | NativeSelect, Button        |
| packages/building-controls/src/levels/LevelProperties.tsx                       | Input                       |
| packages/building-controls/src/plot/FootprintFields.tsx                         | Button                      |
| packages/building-controls/src/rooms/RoomAccess.tsx                             | Button                      |
| packages/building-controls/src/tools/ArchitecturalControls.tsx                  | NativeSelect, Button        |
| packages/building-controls/src/tools/BuildPanel.tsx                             | Button                      |
| packages/building-controls/src/tools/BuildToolContent.tsx                       | Button                      |
| packages/building-controls/src/tools/RoomCreation.tsx                           | Button                      |
| packages/properties-panel/src/common/ArchitectureFields.tsx                     | Input                       |
| packages/properties-panel/src/common/ComponentFields.tsx                        | NativeSelect                |
| packages/properties-panel/src/common/NumericField.tsx                           | Input                       |
| packages/properties-panel/src/common/VoidHostField.tsx                          | NativeSelect                |
| packages/properties-panel/src/finishes/FinishField.tsx                          | NativeSelect                |
| packages/properties-panel/src/finishes/FinishSelect.tsx                         | NativeSelect                |
| packages/properties-panel/src/openings/DoorDestination.tsx                      | NativeSelect                |
| packages/properties-panel/src/openings/DoorNumberFields.tsx                     | Input                       |
| packages/properties-panel/src/openings/DoorSwingFields.tsx                      | NativeSelect                |
| packages/properties-panel/src/openings/DoorWallFields.tsx                       | NativeSelect                |
| packages/properties-panel/src/openings/OpeningFields.tsx                        | NativeSelect                |
| packages/properties-panel/src/relationships/AttachmentForm.tsx                  | Button                      |
| packages/properties-panel/src/relationships/HostFields.tsx                      | NativeSelect                |
| packages/properties-panel/src/relationships/LocalFields.tsx                     | Input                       |
| packages/properties-panel/src/relationships/RelationshipImpact.tsx              | Button                      |
| packages/properties-panel/src/relationships/TopologyMigration.tsx               | Button                      |
| packages/properties-panel/src/shell/InstanceFields.tsx                          | Input                       |
| packages/asset-library/src/cards/AssetCard.tsx                                  | Button                      |
| packages/asset-library/src/favorites/AssetFavorite.tsx                          | Button                      |
| packages/asset-library/src/search/AssetCategory.tsx                             | NativeSelect                |
| packages/asset-library/src/search/AssetFilters.tsx                              | Input                       |
| packages/asset-library/src/surfaces/SettingsAssets.tsx                          | Input, Button               |
| packages/settings/src/navigation/SettingsNavigation.tsx                         | Button                      |
| packages/settings/src/preferences/PreferenceInput.tsx                           | NativeSelect, Input         |
| packages/settings/src/shell/SettingsPage.tsx                                    | Button                      |
| packages/panel-system/src/frames/PanelMenu.tsx                                  | Button                      |
| packages/panel-system/src/frames/PanelRail.tsx                                  | Button                      |
| packages/workspace-shell/src/bottom/BottomPanels.tsx                            | Button                      |
| packages/editor-ui/src/AppNavigation.tsx                                        | Button                      |
| packages/editor-ui/src/BuildingViewControls.tsx                                 | NativeSelect                |
| packages/editor-ui/src/ContextActions.tsx                                       | Button                      |
| packages/editor-ui/src/DesignViewBar.tsx                                        | Button                      |
| packages/editor-ui/src/ExportPanel.tsx                                          | Button                      |
| packages/editor-ui/src/Header.tsx                                               | Button                      |
| packages/editor-ui/src/HomeActions.tsx                                          | Button                      |
| packages/editor-ui/src/HomePage.tsx                                             | Button                      |
| packages/editor-ui/src/NativeProjectControls.tsx                                | Button                      |
| packages/editor-ui/src/NewProjectForm.tsx                                       | Input, NativeSelect, Button |
| packages/editor-ui/src/PlanCanvasControls.tsx                                   | Button                      |
| packages/editor-ui/src/ProjectCardActions.tsx                                   | Button                      |
| packages/editor-ui/src/ProjectFiles.tsx                                         | Button                      |
| packages/editor-ui/src/ProjectGrid.tsx                                          | Input                       |
| packages/editor-ui/src/ProjectTrash.tsx                                         | Button                      |
| packages/editor-ui/src/ProjectTrashDialog.tsx                                   | Button                      |
| packages/editor-ui/src/SelectionTools.tsx                                       | Button                      |
| packages/editor-ui/src/ThemeControl.tsx                                         | Button                      |
| packages/editor-ui/src/ThreeToolbar.tsx                                         | Button                      |
| packages/editor-ui/src/UnreadableRecoveryPanel.tsx                              | Button                      |
| packages/editor-ui/src/WallQuantitiesPanel.tsx                                  | Button                      |
| packages/editor-ui/src/ZoomControl.tsx                                          | Button                      |
| packages/editor-ui/src/render-studio/RenderPanel.tsx                            | Button                      |
| packages/editor-ui/src/render-studio/RenderQuality.tsx                          | Button                      |
| packages/editor-ui/src/render-studio/RenderStudio.tsx                           | Button                      |
| packages/editor-ui/src/settings/collaboration/CollaborationPanel.tsx            | Input, Button               |
| packages/editor-ui/src/settings/collaboration/LocalMembers.tsx                  | Button                      |
| packages/editor-ui/src/settings/collaboration/ReviewNotes.tsx                   | Textarea, Button            |
| packages/editor-ui/src/settings/connections/ClientSetup.tsx                     | Button                      |
| packages/editor-ui/src/settings/connections/ConnectionDiagnostics.tsx           | Button                      |
| packages/editor-ui/src/settings/connections/ConnectionViews.tsx                 | Button                      |
| packages/editor-ui/src/settings/connections/ConnectionsPanel.tsx                | Input, Button               |
| packages/editor-ui/src/settings/connections/CopyBlock.tsx                       | Button, Textarea            |
| packages/editor-ui/src/settings/connections/ModelWriteAccess.tsx                | Button                      |
| packages/editor-ui/src/settings/privacy/PrivacyPanel.tsx                        | Button                      |
| packages/editor-ui/src/settings/updates/AboutPanel.tsx                          | Button                      |
| packages/editor-ui/src/settings/updates/UpdatePanel.tsx                         | Button                      |
| packages/editor-ui/src/workspace/assistant/Assistant.tsx                        | Button                      |
| packages/editor-ui/src/workspace/commands/CommandsPanel.tsx                     | Button                      |
| packages/editor-ui/src/workspace/inspection/BuildingIssues.tsx                  | Button                      |
| packages/editor-ui/src/workspace/views/ViewPanel.tsx                            | Button                      |
| packages/editor-ui/src/settings/connections/permissions/CatalogFilters.tsx      | Input, NativeSelect         |
| packages/editor-ui/src/settings/connections/permissions/McpPermissionsPanel.tsx | Button                      |
| packages/editor-ui/src/settings/connections/permissions/PolicyActions.tsx       | Button                      |
