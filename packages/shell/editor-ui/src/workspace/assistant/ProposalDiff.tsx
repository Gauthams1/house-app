import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@house/ui';
import type { ReactElement } from 'react';
export function ProposalDiff({
  before,
  base,
  current,
}: {
  before: number;
  base: number;
  current: number;
}): ReactElement {
  return (
    <>
      <p>
        F01 sofa · Base D{base} · Current D{current}
      </p>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Property</TableHead>
            <TableHead>Before</TableHead>
            <TableHead>Proposed</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Y position</TableCell>
            <TableCell>{before} m</TableCell>
            <TableCell>2.8 m</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </>
  );
}
