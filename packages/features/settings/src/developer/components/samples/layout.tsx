import type { ReactElement } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ScrollArea,
  Separator,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@house/ui';
import { Facts } from '../../../layout/Result';
import { settingsSections } from '../../../registry/settings-groups';
import { useSettingsServices } from '../../../services/SettingsServices';
import type { Family, SampleProps } from '../family';
const sizes = [
  ['Page title', 'font-name text-[26px] leading-8 font-bold'],
  ['Dialog title', 'font-name text-[20px] leading-6 font-bold'],
  ['Group title', 'font-name text-[16px] leading-5 font-semibold'],
  ['Name', 'font-name text-sm font-semibold'],
  ['Text and 0123456789', 'text-sm tabular-nums'],
  ['Small text', 'text-xs'],
  ['Hint', 'text-xs text-muted-foreground'],
  ['code', 'font-mono text-xs'],
] as const;
function Type(): ReactElement {
  return (
    <>
      {sizes.map(([text, look]) => (
        <p key={text} className={look}>
          {text}
        </p>
      ))}
    </>
  );
}
const surfaces = ['table', 'tray', 'field', 'well', 'ink', 'foam', 'bad'];
function Surfaces(): ReactElement {
  return (
    <ul className="component-surfaces">
      {surfaces.map((name) => (
        <li key={name}>
          <span style={{ background: `var(--${name})` }} />
          {name}
        </li>
      ))}
    </ul>
  );
}
function KeyAndValue(): ReactElement {
  return (
    <Facts
      facts={[
        ['Width', '5 m'],
        ['Depth', '4 m'],
      ]}
    />
  );
}
function ScrollAreas({ theme }: SampleProps): ReactElement {
  return (
    <ScrollArea
      className="h-24"
      tabIndex={0}
      aria-label={`Pages, ${theme}`}
      role="region"
    >
      {settingsSections.map(({ id, title }) => (
        <p key={id}>{title}</p>
      ))}
    </ScrollArea>
  );
}
function Tables(): ReactElement {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Room</TableHead>
          <TableHead>Area</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Bedroom 2</TableCell>
          <TableCell>21.12 m²</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Kitchen</TableCell>
          <TableCell>12.00 m²</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
function Cards(): ReactElement {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Bedroom 2</CardTitle>
        <CardDescription>Ground</CardDescription>
      </CardHeader>
      <CardContent>21.12 m²</CardContent>
    </Card>
  );
}
function Separators(): ReactElement {
  return (
    <>
      <p>Ground</p>
      <Separator />
      <p>First floor</p>
    </>
  );
}
function IsometricModel(): ReactElement {
  return <div className="component-model">{useSettingsServices().draw.firstRoom()}</div>;
}
export const layout: Family[] = [
  { name: 'Type', parts: 'UiTheme', Sample: Type },
  { name: 'Tray and table', parts: 'UiTheme', Sample: Surfaces },
  { name: 'Key and value', parts: '', Sample: KeyAndValue },
  { name: 'Scroll areas', parts: 'ScrollArea, ScrollBar', Sample: ScrollAreas },
  { name: 'Tables', parts: 'Table', Sample: Tables },
  { name: 'Cards', parts: 'Card', Sample: Cards },
  { name: 'Separators', parts: 'Separator', Sample: Separators },
  { name: 'Isometric model', parts: '', Sample: IsometricModel },
].map((family) => ({ ...family, still: true }));
