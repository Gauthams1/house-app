import { expect, it } from 'vitest';
import { commandRegistry, singleBuildingCommandSchema } from '..';

it('registers a handler for every command type the schema accepts', (): void => {
  const schemaTypes = singleBuildingCommandSchema.options
    .map((option): string => option.shape.type.value)
    .sort();
  expect(Object.keys(commandRegistry).sort()).toEqual(schemaTypes);
});
