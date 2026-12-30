import {
  Box3,
  BoxGeometry,
  Color,
  ConstantColorFactor,
  CustomBlending,
  DoubleSide,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  OneFactor,
  Vector3,
} from 'three';
import type { BufferAttribute, BufferGeometry, Object3D, Plane } from 'three';
import type { SceneContext } from './scene-types';
import type { ThemeColours } from './table-colour';
import { modelVersion, requestRedraw } from './redraw';
import { Outline } from './outline';
interface Copy {
  source: Object3D;
  mesh: Mesh;
}
/** Where the space of a room lies in the room. */
interface Space {
  floor: Object3D;
  place: Matrix4;
}
/**
 * One marked element: copies that share its shapes, so marking never rebuilds it. A room is
 * its floor and the space above it. Its walls say little: one between two rooms is built
 * once, for either of them.
 */
class Mark {
  /** What is filled. */
  readonly group = new Group();
  id = '';
  private copies: Copy[] = [];
  private version = -1;
  private space: Space | undefined;
  private readonly body: Mesh;
  constructor(
    private readonly model: Group,
    private readonly material: MeshBasicMaterial,
  ) {
    this.group.matrixWorldAutoUpdate = false;
    this.body = this.twin(new BoxGeometry());
  }
  /** What the line goes around. */
  get shape(): Object3D {
    return this.space ? this.body : this.group;
  }
  dispose(): void {
    this.body.geometry.dispose();
  }
  /** Brings the copies in line with the element. False when there is nothing to mark. */
  sync(): boolean {
    const version = modelVersion(this.model);
    if (this.version !== version) this.rebuild(version);
    for (const { source, mesh } of this.copies) {
      mesh.visible = shown(source, this.model);
      if (!(source instanceof InstancedMesh)) mesh.matrixWorld.copy(source.matrixWorld);
    }
    this.group.visible = this.copies.some(({ mesh }) => mesh.visible);
    if (this.space)
      this.body.matrixWorld.multiplyMatrices(
        this.space.floor.matrixWorld,
        this.space.place,
      );
    return this.group.visible;
  }
  /** False when this is the marked element already. */
  follow(id: string): boolean {
    if (this.id === id) return false;
    this.id = id;
    this.version = -1;
    return true;
  }
  private rebuild(version: number): void {
    this.version = version;
    this.group.clear();
    const element = this.model.children.find((group) => group.name === this.id);
    this.space = element && spaceOf(element);
    this.copies = element && this.id ? this.copy(this.space?.floor ?? element) : [];
    for (const { mesh } of this.copies) this.group.add(mesh);
  }
  private copy(element: Object3D): Copy[] {
    const copies: Copy[] = [];
    element.traverse((source) => {
      if (source instanceof Mesh)
        copies.push({ source, mesh: this.twin(source.geometry as BufferGeometry) });
    });
    const layer = this.model.getObjectByName('__proxy_layer');
    const ids = layer?.userData['ids'] as string[] | undefined;
    const index = ids?.indexOf(this.id) ?? -1;
    if (!(layer instanceof InstancedMesh) || index < 0) return copies;
    const mesh = this.twin(layer.geometry as BufferGeometry);
    layer.getMatrixAt(index, mesh.matrixWorld);
    return [...copies, { source: element.visible ? layer : element, mesh }];
  }
  private twin(geometry: BufferGeometry): Mesh {
    const mesh = new Mesh(geometry, this.material);
    mesh.matrixWorldAutoUpdate = false;
    mesh.renderOrder = 10;
    return mesh;
  }
}
/** From the underside of the floor to the top of the walls. */
export function spaceOf(room: Object3D): Space | undefined {
  const floor = room.children.find((child) => 'roomHeight' in child.userData);
  if (!(floor instanceof Mesh)) return undefined;
  const box = new Box3().setFromBufferAttribute(
    (floor.geometry as BufferGeometry).getAttribute('position') as BufferAttribute,
  );
  box.max.y = Number(floor.userData['roomHeight']);
  const { x, y, z } = box.getSize(new Vector3());
  const place = new Matrix4().makeScale(x, y, z);
  return { floor, place: place.setPosition(box.getCenter(new Vector3())) };
}
function shown(object: Object3D, model: Group): boolean {
  for (let at: Object3D | null = object; at && at !== model; at = at.parent)
    if (!at.visible) return false;
  return true;
}
/** Foam blue on the selected element, a thin line around the one under the pointer. */
export class Highlight {
  // Blue light on the element: its own surface stays readable while you change it.
  private readonly tint = new MeshBasicMaterial({
    transparent: true,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: ConstantColorFactor,
    blendColor: new Color(0.42, 0.74, 1),
    depthWrite: false,
    side: DoubleSide,
    fog: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  private readonly selected: Mark;
  private readonly pointed: Mark;
  private readonly outline = new Outline();
  private marks = [false, false];
  constructor(private readonly ctx: SceneContext) {
    this.selected = new Mark(ctx.model, this.tint);
    this.pointed = new Mark(ctx.model, this.tint);
    ctx.scene.add(this.selected.group);
  }
  /** The fill lies in the scene, behind what stands in front of the element. */
  get fill(): Group {
    return this.selected.group;
  }
  select(id: string): void {
    if (this.selected.follow(id)) requestRedraw(this.ctx.model);
  }
  point(id: string): void {
    if (this.pointed.follow(id)) requestRedraw(this.ctx.model);
  }
  colours({ line, table }: ThemeColours, fill: Color): void {
    this.tint.color.copy(fill).multiplyScalar(0.06);
    this.outline.colours(line, table);
  }
  sync(): void {
    const cut = this.cut();
    this.tint.clippingPlanes = cut ? [cut] : null;
    const chosen = this.selected.sync();
    this.marks = [chosen, this.pointed.id !== this.selected.id && this.pointed.sync()];
  }
  draw(): void {
    if (!this.marks.includes(true)) return;
    this.outline.draw(
      this.ctx.renderer,
      this.ctx.camera,
      [this.selected, this.pointed].map((m, i) => (this.marks[i] ? m.shape : undefined)),
      this.cut(),
    );
  }
  dispose(): void {
    this.ctx.scene.remove(this.selected.group);
    this.selected.dispose();
    this.pointed.dispose();
    this.tint.dispose();
    this.outline.dispose();
  }
  private cut(): Plane | undefined {
    return this.ctx.model.userData['plane'] as Plane | undefined;
  }
}
