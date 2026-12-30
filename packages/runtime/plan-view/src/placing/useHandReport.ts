import { useEffect } from 'react';
import { reportHand } from '@house/editor-react';
import type { Hand } from '@house/editor-react';
import type { Scene, Shown } from './hold';
import { openingSpots, spokenPlace } from './place-words';
/** Text changes once the hand rests, not on every pixel: to be read, then to be spoken. */
const REST = { shown: 80, spoken: 600 } as const;
function spotFor(hand: Hand, { element }: Shown, { floor, length }: Scene): string {
  if (element?.opening) return openingSpots(element, floor, length).join('\n');
  const first = hand.tool === 'room' && !floor.elements.some((e) => e.kind === 'room');
  if (!first) return '';
  return `Draw the first room: click the ${floor.plot ? 'plot' : 'drawing'}, or drag its size.`;
}
/**
 * The strip under the drawing says what is wrong and which wall a door is on. Everything
 * else about the place is only spoken, because you can see it.
 */
export function useHandReport(
  hand: Hand,
  shown: Shown,
  scene: Scene,
  tell: (text: string) => void,
): void {
  const { element, problem } = shown;
  const spot = spotFor(hand, shown, scene);
  const spoken =
    element && !element.opening ? spokenPlace(element, scene.floor, scene.length) : '';
  useEffect((): (() => void) => {
    const timer = window.setTimeout(reportHand, REST.shown, { problem, spot });
    return (): void => {
      window.clearTimeout(timer);
    };
  }, [problem, spot]);
  useEffect((): (() => void) => {
    const timer = window.setTimeout(tell, REST.spoken, spoken);
    return (): void => {
      window.clearTimeout(timer);
    };
  }, [spoken, tell]);
  useEffect(
    () => (): void => {
      reportHand({});
    },
    [],
  );
}
