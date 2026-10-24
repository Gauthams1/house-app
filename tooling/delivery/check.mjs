import { readDeliveryPlan } from './read-plan.mjs';
import { dependencyReadyBatches, validateDeliveryPlan } from './validate-plan.mjs';
const { plan, batches, tickets } = readDeliveryPlan();
validateDeliveryPlan(plan, batches, tickets);
process.stdout.write(
  `Validated ${batches.length} batches and current ticket ownership.\n`,
);
process.stdout.write(
  `Dependencies satisfied (entry checks still required): ${dependencyReadyBatches(batches)
    .map((b) => b.id)
    .join(', ')}\n`,
);
