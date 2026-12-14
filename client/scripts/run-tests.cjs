const { spawnSync } = require('child_process');

const forwardedArgs = process.argv
  .slice(2)
  .filter((arg) => arg !== '--runInBand' && arg !== '--vitest');
const result = spawnSync('npx', ['vitest', 'run', ...forwardedArgs], {
  stdio: 'inherit',
});
process.exit(result.status ?? 1);
