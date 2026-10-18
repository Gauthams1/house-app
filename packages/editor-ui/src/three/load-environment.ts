import type { Texture } from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
export function loadEnvironment(
  loaded: (texture: Texture) => void,
  failed: () => void,
): void {
  const loader = new HDRLoader();
  const bridge = typeof window === 'undefined' ? undefined : window.houseDesktop;
  if (bridge?.environmentData) {
    void bridge
      .environmentData('ENV-001')
      .then((bytes) => {
        loaded(loader.createDataTexture(new Uint8Array(bytes).buffer));
      })
      .catch(failed);
  } else loader.load('./environment/residential-sunset.hdr', loaded, undefined, failed);
}
