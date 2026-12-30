import {
  AdditiveBlending,
  Color,
  DoubleSide,
  MeshBasicMaterial,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
} from 'three';
import type { Camera, Object3D, Plane, WebGLRenderer } from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const vertexShader = `
varying vec2 at;
void main() {
  at = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;
// The mask holds the selected shape in red and the one under the pointer in green. Outside
// of a shape, a pixel belongs to its line when the shape is within the width of the line.
// A thin rim in the colour of the table keeps the line apart from light and dark walls.
const fragmentShader = `
uniform sampler2D mask;
uniform vec2 pixel;
uniform vec3 line;
uniform vec3 rim;
varying vec2 at;
vec2 within(float reach) {
  vec2 found = vec2(0.0);
  for (int i = 0; i < 16; i++) {
    float turn = float(i) * 0.3926991;
    vec2 to = vec2(cos(turn), sin(turn)) * reach * pixel;
    found = max(found, texture2D(mask, at + to).rg);
  }
  return found;
}
void main() {
  vec2 outside = 1.0 - texture2D(mask, at).rg;
  vec2 thin = within(1.5) * outside;
  vec2 wide = within(2.75) * outside;
  float inked = max(wide.r, thin.g);
  float rimmed = max(within(4.0).r * outside.r, wide.g) * 0.7;
  float alpha = max(inked, rimmed);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(mix(rim, line, inked / alpha), alpha);
}`;
/** Draws a line around shapes, on top of the finished picture. */
export class Outline {
  private readonly scene = new Scene();
  private readonly mask = new WebGLRenderTarget(1, 1, { samples: 4 });
  private readonly flat = [0xff0000, 0x00ff00].map(
    (color) =>
      new MeshBasicMaterial({
        color,
        side: DoubleSide,
        depthTest: false,
        depthWrite: false,
        fog: false,
        toneMapped: false,
        blending: AdditiveBlending,
        transparent: true,
      }),
  );
  private readonly quad = new FullScreenQuad(
    new ShaderMaterial({
      uniforms: {
        mask: { value: this.mask.texture },
        pixel: { value: new Vector2() },
        line: { value: new Color() },
        rim: { value: new Color() },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  constructor() {
    this.scene.matrixWorldAutoUpdate = false;
  }
  colours(line: Color, rim: Color): void {
    const { uniforms } = this.quad.material as ShaderMaterial;
    (uniforms['line']?.value as Color).copy(line).convertLinearToSRGB();
    (uniforms['rim']?.value as Color).copy(rim).convertLinearToSRGB();
  }
  /** `shapes` holds the selected one, then the one under the pointer. */
  draw(
    renderer: WebGLRenderer,
    camera: Camera,
    shapes: (Object3D | undefined)[],
    cut: Plane | undefined,
  ): void {
    const { autoClear } = renderer;
    this.fit(renderer);
    renderer.setRenderTarget(this.mask);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.autoClear = false;
    this.cutOut(renderer, camera, shapes, cut);
    renderer.setRenderTarget(null);
    this.quad.render(renderer);
    renderer.autoClear = autoClear;
  }
  dispose(): void {
    this.mask.dispose();
    this.flat.forEach((material) => {
      material.dispose();
    });
    (this.quad.material as ShaderMaterial).dispose();
    this.quad.dispose();
  }
  private cutOut(
    renderer: WebGLRenderer,
    camera: Camera,
    shapes: (Object3D | undefined)[],
    cut: Plane | undefined,
  ): void {
    shapes.forEach((shape, i) => {
      const flat = this.flat[i];
      if (!shape || !flat) return;
      flat.clippingPlanes = cut ? [cut] : null;
      // Shown in a second scene without leaving the first: places are up to date already.
      this.scene.children = [shape];
      this.scene.overrideMaterial = flat;
      renderer.render(this.scene, camera);
    });
    this.scene.children = [];
  }
  private fit(renderer: WebGLRenderer): void {
    const size = renderer.getDrawingBufferSize(new Vector2());
    this.mask.setSize(size.x, size.y);
    const { uniforms } = this.quad.material as ShaderMaterial;
    const ratio = renderer.getPixelRatio();
    (uniforms['pixel']?.value as Vector2).set(ratio / size.x, ratio / size.y);
  }
}
