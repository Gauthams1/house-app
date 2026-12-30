import type { ReactElement } from 'react';
import { Slider as SliderPrimitive } from '@base-ui/react/slider';
interface Props {
  count: number;
  label: string | undefined;
  labelledBy: string | undefined;
}
export function SliderThumbs({ count, label, labelledBy }: Props): ReactElement {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          aria-label={label}
          aria-labelledby={labelledBy}
          className="relative block h-5 w-3 shrink-0 rounded-sm bg-ink select-none after:absolute after:-inset-2 disabled:pointer-events-none"
        />
      ))}
    </>
  );
}
