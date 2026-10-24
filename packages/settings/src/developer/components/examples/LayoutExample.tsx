import type { ReactElement } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Table,
  TableCaption,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Separator,
  ScrollArea,
} from '@house/ui';
export function LayoutExample({ id }: { id: string }): ReactElement {
  if (id === 'table') return <TableExample />;
  if (id === 'scroll')
    return (
      <ScrollArea className="h-40 w-full">
        <div className="component-scroll-content">
          {Array.from({ length: 20 }, (_, i) => (
            <p key={i}>Example room {i + 1}</p>
          ))}
        </div>
      </ScrollArea>
    );
  if (id === 'separator')
    return (
      <>
        <p>Building geometry</p>
        <Separator />
        <p>Presentation preferences</p>
      </>
    );
  if (id === 'theme')
    return (
      <div className="component-theme">
        <span>Canvas</span>
        <span>Surface</span>
        <span>Selected</span>
        <p>
          UiTheme is active at the app root. Change Appearance in Settings to review both
          themes.
        </p>
      </div>
    );
  return (
    <Card>
      <CardHeader>
        <CardTitle>Courtyard House</CardTitle>
        <CardDescription>Ground floor · schematic study</CardDescription>
      </CardHeader>
      <CardContent>24 m² living room with two hosted openings.</CardContent>
    </Card>
  );
}

function TableExample(): ReactElement {
  return (
    <Table>
      <TableCaption>Example room schedule</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Room</TableHead>
          <TableHead>Area</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Living</TableCell>
          <TableCell>24 m²</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Kitchen</TableCell>
          <TableCell>12 m²</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
