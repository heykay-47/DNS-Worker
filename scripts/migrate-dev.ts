import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { unstable_readConfig } from 'wrangler';
import { getPackageRoot, loadDotEnv, loadEnvFiles } from '../src/serverfull/config';
import { getDatabaseService } from '../src/lib/turso';

const root = getPackageRoot();
loadDotEnv(path.join(root, '.dev.vars'));
loadDotEnv(path.join(root, '.env'));
const config = unstable_readConfig({});
const configuredService = config.vars.DATABASE_SERVICE;
if (process.env.DATABASE_SERVICE === undefined && typeof configuredService === 'string') {
  process.env.DATABASE_SERVICE = configuredService;
}
loadEnvFiles(root);

const activeService = getDatabaseService(process.env, false);
const hasD1Binding = config.d1_databases.some(({ binding }) => binding === 'DB');
if (activeService !== 'D1' || !hasD1Binding) {
  console.log(`[Dev] DATABASE_SERVICE is '${activeService}' (DB binding is ${hasD1Binding ? 'active' : 'omitted'}). Skipping local D1 migration.`);
  process.exit(0);
}

console.log('[Dev] Applying local D1 migrations for development...');
const result = spawnSync('npx', ['wrangler', 'd1', 'migrations', 'apply', 'DB', '--local'], {
  stdio: 'inherit',
  shell: process.platform === 'win32'
});

process.exit(result.status ?? 1);
