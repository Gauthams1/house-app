import { prepareVegetation } from './surfaces/vegetation-materials';
import { renderAssetElement, normalizePlanting } from './meshes/planting-model';
import { cachedModel } from './model-cache';
import { Box3, Vector3, Group } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { assetCatalog } from '@house/editor-state';
import type { Element } from '@house/editor-state';
export async function loadModel(element: Element): Promise<Group | undefined> {
  element = renderAssetElement(element);
  const asset = assetCatalog.find(
    (a): boolean =>
      a.id ===
      (element.assetId ??
        (element.id === 'F01' && element.name === 'Sofa' ? 'FUR-001-ALT' : undefined)),
  );
  if (!asset?.model) return undefined;
  const group = await cachedModel(asset.model, async (): Promise<Group> => {
    const source = await decodeModel(asset);
    if (asset.category === 'Vegetation') prepareVegetation(source);
    return source;
  });
  normalizeModel(group, element);
  group.traverse((child): void => {
    child.castShadow = child.receiveShadow = true;
  });
  return group;
}
function normalizeModel(group: Group, element: Element): void {
  if (element.architecture?.type === 'planting') {
    normalizePlanting(group, element);
    return;
  }
  const bounds = new Box3().setFromObject(group);
  const size = bounds.getSize(new Vector3());
  group.scale.set(
    element.width / Math.max(size.x, 0.001),
    element.height
      ? element.height / Math.max(size.y, 0.001)
      : element.width / Math.max(size.x, 0.001),
    element.depth / Math.max(size.z, 0.001),
  );
  centerModel(group, element);
}

function centerModel(group: Group, element: Element): void {
  const measured = new Box3().setFromObject(group);
  const center = measured.getCenter(new Vector3());
  group.position.set(-center.x, -measured.min.y, -center.z);
  if (element.kind === 'component') {
    group.position.x += element.width / 2;
    group.position.z += element.depth / 2;
  }
}

async function decodeModel(asset: {
  id: string;
  model?: string | undefined;
}): Promise<Group> {
  const loader = new GLTFLoader();
  const bridge = window.houseDesktop;
  const gltf = bridge
    ? await loader.parseAsync(new Uint8Array(await bridge.modelData(asset.id)).buffer, '')
    : await loader.loadAsync(asset.model ?? '');
  return gltf.scene;
}
