import type { ReactElement } from 'react';
import { areaLabel, lengthLabel, usePreferences } from '@house/editor-react';
import { Preference } from '../fields/Preference';
import { Page } from '../layout/Page';
import { Result } from '../layout/Result';
import { Hint, Section } from '../layout/Section';
/** The sample room, in metres. */
const WIDTH = 5;
const DEPTH = 4;
export function UnitsPage(): ReactElement {
  const preferences = usePreferences();
  const { units } = preferences;
  const size = [WIDTH, DEPTH].map((length) => lengthLabel(length, preferences));
  return (
    <Page
      id="units"
      drawing
      result={
        <Result
          title="Sample room"
          note={size.join(' × ')}
          left={`Length · ${units}`}
          right={`Area · ${units === 'ft' ? 'ft²' : 'm²'}`}
        >
          <SampleRoom width={WIDTH} depth={DEPTH} />
        </Result>
      }
    >
      <Section title="Units">
        <Preference name="units" />
        <Preference name="precision" />
        <Hint>Only the display changes; the model stays in metres.</Hint>
      </Section>
    </Page>
  );
}
/** A room with its sizes, drawn at 82 units to a metre. */
function SampleRoom({ width, depth }: { width: number; depth: number }): ReactElement {
  const preferences = usePreferences();
  const [across, along] = [width * 82, depth * 82];
  const tick = (x: number, y: number): string =>
    `M${String(x - 5)} ${String(y + 5)}l10-10`;
  return (
    <svg className="sample-room" viewBox="0 0 600 500" aria-hidden="true">
      <path
        className="sample-shade"
        d={`M114 103h${String(across + 21)}v${String(along + 21)}h-${String(across + 21)}z`}
      />
      <rect x="105" y="94" width={across} height={along} />
      <path
        d={`M105 80V36M${String(105 + across)} 80V36M105 50h${String(across)}M92 94H47M92 ${String(94 + along)}H47M62 94v${String(along)}`}
      />
      <path
        d={[
          tick(105, 50),
          tick(105 + across, 50),
          tick(62, 94),
          tick(62, 94 + along),
        ].join('')}
      />
      <text x={105 + across / 2} y="36">
        {lengthLabel(width, preferences)}
      </text>
      <text transform={`translate(46 ${String(94 + along / 2)}) rotate(-90)`}>
        {lengthLabel(depth, preferences)}
      </text>
      <text className="sample-area" x={105 + across / 2} y={103 + along / 2}>
        {areaLabel(width * depth, preferences)}
      </text>
    </svg>
  );
}
