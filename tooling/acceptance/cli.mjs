/** Parses `--scenario a,b`, `--report-dir path`, `--keep-profile` and `--list`. */
export function parseArgs(argv) {
  const options = {
    scenarios: [],
    reportDir: '.acceptance',
    keepProfile: false,
    list: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const flag = argv[i];
    if (flag === '--keep-profile') options.keepProfile = true;
    else if (flag === '--list') options.list = true;
    else if (flag === '--scenario')
      options.scenarios.push(...String(argv[++i]).split(','));
    else if (flag === '--report-dir') options.reportDir = String(argv[++i]);
    else throw new Error(`Unknown option ${flag}`);
  }
  return options;
}
export function selectScenarios(all, names) {
  if (!names.length) return all;
  const unknown = names.filter((name) => !all.some((s) => s.name === name));
  if (unknown.length) throw new Error(`Unknown scenario: ${unknown.join(', ')}`);
  return all.filter((s) => names.includes(s.name));
}
