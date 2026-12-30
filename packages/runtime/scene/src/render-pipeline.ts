import { HalfFloatType, Vector2, WebGLRenderTarget } from 'three';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import type { SceneContext } from './scene-types';
import { Highlight } from './highlight';
import { interiorWalls } from './meshes/interior-walls';
import { OcclusionMask } from './occlusion-mask';
import { contactEnabled } from './render-quality';
import { currentRenderSettings } from './render-settings';
import { requestRedraw } from './redraw';
import { clipDepth, refreshPlaces } from './scene-bounds';
import { lightFor, themeColours } from './table-colour';
const target = (samples: number): WebGLRenderTarget =>
  new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    samples,
    resolveDepthBuffer: false,
  });
/** Scene, contact shadows, film curve, then the line around the selected element. */
export class RenderPipeline {
  readonly highlight: Highlight;
  private readonly picture = target(4);
  private readonly shaded = target(0);
  private readonly occlusion: GTAOPass;
  private readonly output = new OutputPass();
  private readonly mask: OcclusionMask;
  private faded = true;
  private asked = false;
  constructor(private readonly ctx: SceneContext) {
    this.highlight = new Highlight(ctx);
    this.occlusion = new GTAOPass(ctx.scene, ctx.camera, 1, 1);
    this.occlusion.blendIntensity = 0.55;
    this.occlusion.updateGtaoMaterial({
      radius: 0.45,
      thickness: 0.3,
      distanceFallOff: 1,
      samples: 8,
    });
    this.mask = new OcclusionMask(ctx.model);
    this.output.renderToScreen = true;
  }
  /** A plain picture leaves out what only helps while you work. */
  render(plain = false): void {
    const { renderer, scene, camera } = this.ctx;
    this.prepare();
    if (plain) this.highlight.fill.visible = false;
    renderer.setRenderTarget(this.picture);
    if (!this.asked) this.askForShaders();
    renderer.render(scene, camera);
    const lit = this.contact() ? this.shade() : this.picture;
    this.output.render(renderer, this.shaded, lit, 0, false);
    if (!plain) this.highlight.draw();
  }
  /**
   * Asks for the shaders of the whole house together, before its first picture. While it
   * draws, three asks for one, waits for it and only then comes to the next. That takes
   * seconds the first time on a Mac, when macOS has to translate every one of them.
   */
  private askForShaders(): void {
    this.asked = true;
    const { renderer, scene, camera } = this.ctx;
    renderer.compile(scene, camera);
  }
  /** Brings sizes, colours, places and marks up to date. */
  private prepare(): void {
    this.fit();
    if (this.faded) this.colours();
    refreshPlaces(this.ctx);
    interiorWalls(this.ctx);
    clipDepth(this.ctx);
    this.highlight.sync();
  }
  /** Theme or exposure changed: colours are taken again before the next picture. */
  recolour(): void {
    this.faded = true;
    requestRedraw(this.ctx.model);
  }
  private fit(): void {
    const { x, y } = this.ctx.renderer.getDrawingBufferSize(new Vector2());
    if (this.picture.width === x && this.picture.height === y) return;
    this.picture.setSize(x, y);
    this.shaded.setSize(x, y);
    this.occlusion.setSize(x, y);
  }
  /** The table and the marks show the colours of the theme, whatever the exposure. */
  private colours(): void {
    this.faded = false;
    const { renderer, scene } = this.ctx;
    const theme = themeColours(renderer.domElement);
    const exposure = renderer.toneMappingExposure;
    scene.background = lightFor(theme.table, exposure);
    this.highlight.colours(theme, lightFor(theme.foam, exposure));
  }
  dispose(): void {
    this.highlight.dispose();
    this.occlusion.dispose();
    this.occlusion.gtaoMaterial.dispose();
    this.occlusion.blendMaterial.dispose();
    this.output.dispose();
    this.picture.dispose();
    this.shaded.dispose();
  }
  private contact(): boolean {
    const { renderer, scene, model } = this.ctx;
    const on = contactEnabled(currentRenderSettings(scene), model.userData['view']);
    renderer.domElement.dataset['contactShading'] = on ? 'gtao' : 'disabled';
    return on;
  }
  private shade(): WebGLRenderTarget {
    this.mask.hide();
    const { fill } = this.highlight;
    const { visible } = fill;
    fill.visible = false;
    this.occlusion.render(this.ctx.renderer, this.shaded, this.picture, 0, false);
    fill.visible = visible;
    this.mask.restore();
    return this.shaded;
  }
}
