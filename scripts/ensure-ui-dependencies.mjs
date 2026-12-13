import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const webModules = new URL('../web/node_modules/', import.meta.url);
if (!existsSync(webModules)) {
  const npm = process.env.npm_execpath;
  if (!npm) throw new Error('Run the UI build or development script through npm.');
  execFileSync(process.execPath, [npm, 'run', 'ui:install'], {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    stdio: 'inherit'
  });
}
