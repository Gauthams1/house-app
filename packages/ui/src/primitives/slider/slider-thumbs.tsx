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
          className="relative block size-3 shrink-0 rounded-full border border-ring bg-white ring-ring/50 transition-[color,box-shadow] select-none after:absolute after:-inset-2 hover:ring-3 focus-visible:ring-3 focus-visible:outline-hidden active:ring-3 disabled:pointer-events-none disabled:opacity-50"
        />
      ))}
    </>
  );
}
