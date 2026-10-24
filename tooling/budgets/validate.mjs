function validateExceptions(exceptions, metrics, label) {
  for (const [path, rule] of Object.entries(exceptions)) {
    if (!metrics.some((m) => m.path === path))
      throw new Error(`Stale ${label} policy: ${path}`);
    if (
      !Number.isInteger(rule.maxFiles) ||
      rule.maxFiles < 0 ||
      typeof rule.reason !== 'string' ||
      rule.reason.trim().length < 20
    )
      throw new Error(`Invalid bounded ${label} policy: ${path}`);
  }
}
function directoryFailures(metric, policy) {
  const limit = policy.directories[metric.path]?.maxFiles ?? policy.directoryLimit;
  const failures = [];
  if (metric.files > limit)
    failures.push(`${metric.path}: ${metric.files} direct source files exceeds ${limit}`);
  if (
    metric.files > policy.fragmentation.minFiles &&
    metric.lines / metric.files < policy.fragmentation.minAverageLines
  )
    failures.push(
      `${metric.path}: ${metric.files} files average ${(metric.lines / metric.files).toFixed(2)} lines; minimum ${policy.fragmentation.minAverageLines}`,
    );
  return failures;
}
function unitFailures(metric, policy) {
  const review = policy.packages[metric.path];
  if (review && metric.files > review.maxFiles)
    return [
      `${metric.path}: ${metric.files} source files exceeds reviewed baseline ${review.maxFiles}`,
    ];
  if (
    !review &&
    metric.files > policy.packageReview.minFiles &&
    metric.lines > policy.packageReview.minLines
  )
    return [
      `${metric.path}: ${metric.files} files / ${metric.lines} lines requires a measured ownership review`,
    ];
  return [];
}
export function budgetFailures(metrics, policy) {
  validateExceptions(policy.directories, metrics.directories, 'directory');
  validateExceptions(policy.packages, metrics.units, 'package');
  return [
    ...metrics.directories.flatMap((d) => directoryFailures(d, policy)),
    ...metrics.units.flatMap((p) => unitFailures(p, policy)),
  ];
}
