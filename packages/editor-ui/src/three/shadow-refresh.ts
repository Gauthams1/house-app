import type { Group, WebGLRenderer } from 'three';
export function requestShadowRefresh(model: Group): void {
  model.userData['shadowDirty'] = true;
}
export function refreshShadows(renderer: WebGLRenderer, model: Group): void {
  if (!model.userData['shadowDirty']) return;
  renderer.shadowMap.needsUpdate = true;
  model.userData['shadowDirty'] = false;
}
