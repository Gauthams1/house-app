import type { SettingsGroup } from '../contracts/SettingsGroup';
export type { SettingsGroup } from '../contracts/SettingsGroup';
export const settingsNavigation = [
  { title: 'Office', ids: ['general', 'appearance', 'assets', 'connections'] },
  { title: 'Project', ids: ['units', 'defaults', 'drawings', 'files'] },
  { title: 'Workspace', ids: ['keyboard', 'canvas', 'collaboration', 'exchange'] },
  { title: 'System', ids: ['privacy', 'performance', 'about'] },
];
export const settingsGroups: Record<string, SettingsGroup[]> = {
  general: [
    {
      title: 'Developer tools',
      hint: 'Show Tickets and UI Components in Settings. Component examples and manual checks use their own local state.',
      keys: ['developerMode'],
    },
    {
      title: 'Practice identity',
      hint: 'Authorship for drawing title blocks.',
      keys: ['office', 'author'],
    },
    {
      title: 'Current project',
      hint: 'Rename the active project without changing its geometry.',
      keys: ['projectName'],
    },
  ],
  appearance: [
    {
      title: 'Appearance',
      hint: 'Applies across Home, Design and every Settings page.',
      preview: 'appearance',
    },
    {
      title: 'Drawing paper',
      hint: 'Exported sheets stay white in either app appearance.',
      preview: 'drawings',
    },
  ],
  assets: [
    {
      title: 'Catalog',
      hint: 'Preserved local finishes and measured furniture with source information.',
      preview: 'assets',
    },
    {
      title: 'Managed storage',
      hint: 'Source assets stay separate from project geometry.',
      keys: ['showUnavailable'],
    },
  ],
  connections: [
    {
      title: 'Local assistant connection',
      hint: 'Off by default. Connect Claude Code, Codex or OpenCode; enable project edits explicitly.',
      action: 'connections',
    },
  ],
  units: [
    {
      title: 'Dimensions & quantities',
      hint: 'Display units change; geometry remains stored in metres.',
      keys: ['units', 'precision'],
      preview: 'units',
    },
  ],
  defaults: [
    {
      title: 'First room',
      hint: 'These defaults apply to new projects. Existing rooms are unchanged.',
      keys: ['defaultWidth', 'defaultDepth', 'defaultFinish'],
    },
    {
      title: 'Start a project',
      hint: 'Preserve a backup before replacing the active project.',
      action: 'defaults',
    },
  ],
  drawings: [
    {
      title: 'Sheet & linework',
      hint: 'Scaled schematic drawings for design review.',
      keys: ['sheet', 'scale', 'lineWeight'],
      preview: 'drawings',
    },
    {
      title: 'Export a drawing',
      hint: 'Choose SVG for a white paper sheet.',
      action: 'drawings',
    },
  ],
  files: [
    {
      title: 'Working file',
      hint: 'Open a validated House project or save a portable file.',
      action: 'files',
    },
    {
      title: 'Recovery policy',
      hint: 'Browser-profile recovery is separate from native project files.',
      keys: ['autosave', 'recoveryCount'],
    },
  ],
  keyboard: [
    {
      title: 'Canvas shortcuts',
      hint: 'Command on macOS; Control on other platforms. Shortcuts stay inactive while typing. ⌘Drag moves elements; plain drag navigates camera. ⌘[/⌘] change floor.',
      keys: ['undoKey', 'redoKey', 'assetKey'],
    },
  ],
  canvas: [
    {
      title: 'Drawing workspace',
      hint: 'Grid, labels and default zoom support precise selection.',
      keys: ['zoom', 'showLabels', 'textureRepeat'],
      preview: 'canvas',
    },
  ],
  collaboration: [
    { title: 'Active role', hint: 'Reviewer mode blocks model edits.', keys: ['role'] },
    {
      title: 'Office roster & review',
      hint: 'Local roles and notes. Online sharing is not enabled.',
      action: 'collaboration',
    },
  ],
  exchange: [
    {
      title: 'Export format',
      hint: 'House JSON, scaled SVG, or an SI element schedule.',
      keys: ['exportFormat'],
      preview: 'exchange',
    },
    {
      title: 'Export current draft',
      hint: 'IFC and DWG remain future formats.',
      action: 'export',
    },
  ],
  privacy: [
    {
      title: 'Local data',
      hint: 'Turning recovery off removes saved recovery copies. Download a file first.',
      keys: ['localRecovery'],
    },
    {
      title: 'Reset & access',
      hint: 'Reset preferences keeps the working model. Revoke assistant access independently.',
      action: 'privacy',
    },
  ],
  performance: [
    {
      title: 'History & loading',
      hint: 'Bound history memory and load previews only as needed.',
      keys: ['historyLimit', 'thumbnailMode'],
    },
  ],
  about: [
    {
      title: 'House',
      hint: 'Version, redacted diagnostics and optional publisher updates.',
      action: 'about',
    },
    {
      title: 'Publisher feed',
      hint: 'Use an HTTPS release manifest from your publisher.',
      keys: ['updateFeed'],
    },
  ],
};
