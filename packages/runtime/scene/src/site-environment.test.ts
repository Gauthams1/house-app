import { DirectionalLight, Group, HemisphereLight, Scene } from 'three';
import { expect, it } from 'vitest';
import { applySiteEnvironment } from './site-environment';
import { timeLooks } from './render-lighting';

function fixture(): { scene: Scene; model: Group; sun: DirectionalLight } {
  const scene = new Scene();
  const sun = new DirectionalLight(0xffedce, 2.6);
  sun.name = 'residential-sun';
  scene.add(sun, sun.target, new HemisphereLight(0xdce9ff, 0x9c8967, 0.5));
  return { scene, model: new Group(), sun };
}
const dusk = { ground: 'desert', timeOfDay: 'dusk', haze: 0.5 } as const;
const midday = { ground: 'desert', timeOfDay: 'midday', haze: 0 } as const;

it('applies dusk to sun, haze and sky', (): void => {
  const { scene, model, sun } = fixture();
  applySiteEnvironment({ scene, model }, dusk);
  expect(sun.intensity).toBe(timeLooks.dusk.sun);
  expect(sun.color.getHex()).toBe(timeLooks.dusk.sunColor);
  expect(sun.position.y).toBeGreaterThan(0);
  expect(scene.fog).not.toBeNull();
});
it('lights the hemisphere per time of day', (): void => {
  const { scene, model } = fixture();
  applySiteEnvironment({ scene, model }, dusk);
  const hemi = scene.children.find(
    (c): c is HemisphereLight => c instanceof HemisphereLight,
  );
  expect(hemi?.intensity).toBe(timeLooks.dusk.hemi);
});
it('switches to midday and removes haze at zero', (): void => {
  const { scene, model, sun } = fixture();
  applySiteEnvironment({ scene, model }, dusk);
  applySiteEnvironment({ scene, model }, midday);
  expect(sun.intensity).toBe(timeLooks.midday.sun);
  expect(scene.fog).toBeNull();
});
it('does nothing twice for the same site', (): void => {
  const { scene, model, sun } = fixture();
  applySiteEnvironment({ scene, model }, dusk);
  sun.intensity = 1.23;
  applySiteEnvironment({ scene, model }, dusk);
  expect(sun.intensity).toBe(1.23);
});
it('restores the legacy sun colour and clears haze when the site is removed', (): void => {
  const { scene, model, sun } = fixture();
  applySiteEnvironment({ scene, model }, dusk);
  applySiteEnvironment({ scene, model }, undefined);
  expect(scene.fog).toBeNull();
  expect(sun.color.getHex()).toBe(0xffedce);
  expect(scene.userData['site']).toBeUndefined();
});
