import test from '@house/project-model/examples/test-mcp.house.json?raw';
import starter from '@house/project-model/examples/two-floor-starter.house.json?raw';
import basements from '@house/project-model/examples/basement-connections.house.json?raw';
import glass from '@house/project-model/examples/glass-pavilion.house.json?raw';
import { parseProject } from '@house/project-model';
export const exampleProjects = [test, starter, basements, glass].map(parseProject);
/** Stands beside the first house in every new library. */
export const [requestedHouse] = exampleProjects;
/** What that house was called until 2027. Libraries from before still have it so. */
export const formerName = 'test mcp';
