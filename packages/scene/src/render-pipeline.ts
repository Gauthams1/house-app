import { currentRenderSettings } from './render-settings';
import { contactEnabled } from './render-quality';
import { finishCapture, cancelCapture } from './render-capture';
import { OcclusionMask, RestoreOcclusionMask } from './occlusion-mask';
import { interiorWalls } from './meshes/interior-walls';
import { Vector2 } from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import type { SceneContext } from './scene-types';
export class RenderPipeline {
  private ratio = 0;
  private readonly composer: EffectComposer;
  private readonly occlusion: GTAOPass;
  private readonly output = new OutputPass();
  private readonly mask: OcclusionMask;
  private readonly restore: RestoreOcclusionMask;
  constructor(private readonly ctx: SceneContext) {
    this.composer = new EffectComposer(ctx.renderer);
    this.composer.renderTarget1.samples = this.composer.renderTarget2.samples = 2;
    this.occlusion = new GTAOPass(ctx.scene, ctx.camera, 1, 1);
    this.mask = new OcclusionMask(ctx.model);
    this.restore = new RestoreOcclusionMask(this.mask);
    this.configurePasses();
    this.resize();
  }
  private configurePasses(): void {
    this.occlusion.blendIntensity = 0.55;
    this.occlusion.updateGtaoMaterial({
      radius: 0.45,
      thickness: 0.3,
      distanceFallOff: 1,
      samples: 8,
    });
    this.composer.addPass(new RenderPass(this.ctx.scene, this.ctx.camera));
    this.composer.addPass(this.mask);
    this.composer.addPass(this.occlusion);
    this.composer.addPass(this.restore);
    this.composer.addPass(this.output);
  }
  render(): void {
    interiorWalls(this.ctx);

    if (this.ratio !== this.ctx.renderer.getPixelRatio()) this.resize();
    this.occlusion.enabled = contactEnabled(
      currentRenderSettings(this.ctx.scene),
      this.ctx.model.userData['view'],
    );
    this.mask.enabled = this.restore.enabled = this.occlusion.enabled;
    this.ctx.renderer.domElement.dataset['contactShading'] = this.occlusion.enabled
      ? 'gtao'
      : 'disabled';
    this.composer.render();
    finishCapture(this.ctx);
  }
  resize(): void {
    this.ratio = this.ctx.renderer.getPixelRatio();
    this.composer.setPixelRatio(this.ratio);
    const size = this.ctx.renderer.getSize(new Vector2());
    this.composer.setSize(Math.max(1, size.x), Math.max(1, size.y));
    this.occlusion.setSize(
      Math.max(1, Math.round(size.x)),
      Math.max(1, Math.round(size.y)),
    );
  }
  dispose(): void {
    cancelCapture(this.ctx);
    this.occlusion.dispose();
    this.occlusion.gtaoMaterial.dispose();
    this.occlusion.blendMaterial.dispose();
    this.output.dispose();
    this.composer.dispose();
  }
}
