import {
  AmbientLight,
  DirectionalLight,
  HemisphereLight,
  PCFShadowMap,
  ACESFilmicToneMapping,
  SRGBColorSpace,
} from 'three';
import type { Scene, WebGLRenderer } from 'three';
export function configureRenderer(renderer: WebGLRenderer): void {
  renderer.localClippingEnabled = true;
  renderer.info.autoReset = false;
  renderer.transmissionResolutionScale = 0.5;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = PCFShadowMap;
}
export function addDaylight(scene: Scene): void {
  const sun = new DirectionalLight(0xffedce, 2.6);
  sun.name = 'residential-sun';
  sun.position.set(-12, 28, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -30,
    right: 30,
    top: 35,
    bottom: -30,
    near: 0.5,
    far: 100,
  });
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  scene.add(
    new AmbientLight(0xffffff, 0.08),
    new HemisphereLight(0xdce9ff, 0x9c8967, 0.5),
    sun,
    sun.target,
  );
}
